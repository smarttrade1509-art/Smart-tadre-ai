/* Smart Trade AI 0.1 — somente leitura. Não contém funções de envio de ordens. */
const SYMBOLS = ["BTCUSDT","ETHUSDT","SOLUSDT","BNBUSDT","XRPUSDT","DOGEUSDT"];
const REST = "https://data-api.binance.vision/api/v3/klines";
const STREAM = "wss://data-stream.binance.vision/stream?streams=" +
  SYMBOLS.map(s => `${s.toLowerCase()}@kline_1m`).join("/");
const store = {};
const $ = id => document.getElementById(id);
const fmt = n => n == null ? "—" : Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits: n < 1 ? 6 : 2});
const shortName = s => s.replace("USDT","/USDT");

function setConnection(state, text){
  $("connectionDot").className = "dot " + (state || "");
  $("connectionText").textContent = text;
}
function initStore(symbol){
  store[symbol] = {candles:[], price:null, change:null, signal:"AGUARDAR", reason:"Aguardando candles fechados", score:0};
}
async function loadHistory(symbol){
  const url = `${REST}?symbol=${symbol}&interval=1m&limit=180`;
  const response = await fetch(url);
  if(!response.ok) throw new Error(`Binance HTTP ${response.status}`);
  const rows = await response.json();
  store[symbol].candles = rows.map(r=>({time:r[0],open:+r[1],high:+r[2],low:+r[3],close:+r[4],volume:+r[5],closed:true}));
  const c = store[symbol].candles;
  if(c.length>1) store[symbol].change = ((c.at(-1).close/c[0].open)-1)*100;
  analyze(symbol); renderCard(symbol);
}
function ema(values, period){
  if(values.length<period) return null;
  const k=2/(period+1); let result=values.slice(0,period).reduce((a,b)=>a+b,0)/period;
  for(let i=period;i<values.length;i++) result=values[i]*k+result*(1-k);
  return result;
}
function rsi(values, period=14){
  if(values.length<=period) return null;
  let gains=0,losses=0;
  for(let i=values.length-period;i<values.length;i++){const d=values[i]-values[i-1];if(d>0)gains+=d;else losses-=d;}
  if(losses===0) return 100;
  return 100-(100/(1+gains/losses));
}
function macdPositive(values){
  const fast=ema(values,12), slow=ema(values,26);
  return fast!==null && slow!==null && fast>slow;
}
function aggregate(candles, size){
  const out=[];
  for(let i=0;i+size<=candles.length;i+=size){
    const part=candles.slice(i,i+size);
    out.push({open:part[0].open,close:part.at(-1).close});
  }
  return out;
}
function analyze(symbol){
  const all=store[symbol].candles.filter(c=>c.closed);
  if(all.length<60){store[symbol].signal="AGUARDAR";store[symbol].reason="Histórico insuficiente";return;}
  const closes=all.map(c=>c.close), last=closes.at(-1);
  const e9=ema(closes,9),e21=ema(closes,21),e50=ema(closes,50),r=rsi(closes);
  const volumeAvg=all.slice(-21,-1).reduce((a,c)=>a+c.volume,0)/20;
  const volumeOk=all.at(-1).volume>volumeAvg;
  const trend=e9>e21 && e21>e50 && last>e9;
  const momentum=macdPositive(closes);
  const rsiOk=r!==null && r>=50 && r<=68;
  const volOk=volumeOk;
  const m5=aggregate(all,5),m15=aggregate(all,15);
  const trend5=m5.length>=10 && m5.at(-1).close>m5.at(-1).open;
  const trend15=m15.length>=5 && m15.at(-1).close>m15.at(-1).open;
  const buyScore=[trend,momentum,rsiOk,volOk,trend5,trend15].filter(Boolean).length;
  const sellTrend=e9<e21 && e21<e50 && last<e9;
  const sellRsi=r!==null && r>=32 && r<=50;
  const sellScore=[sellTrend,!momentum,sellRsi,volOk, m5.length>=10&&m5.at(-1).close<m5.at(-1).open,m15.length>=5&&m15.at(-1).close<m15.at(-1).open].filter(Boolean).length;
  let signal="AGUARDAR",reason=`Confirmações de alta ${buyScore}/6 · baixa ${sellScore}/6`;
  if(buyScore>=5 && trend && momentum && rsiOk) signal="COMPRA";
  else if(sellScore>=5 && sellTrend && !momentum && sellRsi) signal="VENDA";
  store[symbol].signal=signal;store[symbol].score=Math.max(buyScore,sellScore);
  store[symbol].reason=reason+` · RSI ${r?.toFixed(1)??"—"}`;
}
function drawChart(canvas, candles){
  const ctx=canvas.getContext("2d"),w=canvas.width=canvas.clientWidth*devicePixelRatio,h=canvas.height=canvas.clientHeight*devicePixelRatio;
  ctx.clearRect(0,0,w,h);if(candles.length<2)return;
  const data=candles.slice(-55),min=Math.min(...data.map(c=>c.low)),max=Math.max(...data.map(c=>c.high)),range=max-min||1;
  const y=v=>h-((v-min)/range)*(h-12*devicePixelRatio)-6*devicePixelRatio;
  const step=w/data.length,body=Math.max(2*devicePixelRatio,step*.52);
  data.forEach((c,i)=>{const x=i*step+step/2,up=c.close>=c.open;ctx.strokeStyle=up?"#3dd598":"#ff7185";ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=devicePixelRatio;ctx.beginPath();ctx.moveTo(x,y(c.high));ctx.lineTo(x,y(c.low));ctx.stroke();const top=y(Math.max(c.open,c.close)),bottom=y(Math.min(c.open,c.close));ctx.fillRect(x-body/2,top,body,Math.max(1*devicePixelRatio,bottom-top));});
}
function renderCard(symbol){
  const d=store[symbol],el=document.getElementById(`card-${symbol}`);if(!el)return;
  el.querySelector(".price").textContent=d.price?fmt(d.price)+" USDT":fmt(d.candles.at(-1)?.close)+" USDT";
  const ch=d.change,changeEl=el.querySelector(".change");changeEl.textContent=ch==null?"Variação do histórico":`${ch>=0?"+":""}${ch.toFixed(2)}% no histórico carregado`;changeEl.className="change "+(ch>=0?"positive":"negative");
  const sig=el.querySelector(".signal");sig.textContent=d.signal;sig.className="signal "+(d.signal==="COMPRA"?"buy":d.signal==="VENDA"?"sell":"wait");
  el.querySelector(".details").textContent=d.reason;
  drawChart(el.querySelector("canvas"),d.candles);
}
function createCards(){
  $("assetGrid").innerHTML=SYMBOLS.map(s=>`<article class="asset-card" id="card-${s}">
    <div class="coin-head"><div><div class="coin-name">${shortName(s)}</div><div class="coin-symbol">BINANCE · SPOT · M1</div></div><span class="small muted">● ao vivo</span></div>
    <div class="price">Carregando...</div><div class="change muted">—</div>
    <canvas class="chart" aria-label="Gráfico de candles ${s}"></canvas>
    <div class="signal-row"><span class="signal wait">AGUARDAR</span><span class="details">Aguardando dados</span></div>
  </article>`).join("");
}
function connect(){
  const ws=new WebSocket(STREAM);
  ws.onopen=()=>setConnection("live","Dados conectados");
  ws.onmessage=event=>{
    const packet=JSON.parse(event.data),k=packet.data?.k;if(!k)return;
    const symbol=k.s;if(!store[symbol])return;
    const d=store[symbol],c={time:k.t,open:+k.o,high:+k.h,low:+k.l,close:+k.c,volume:+k.v,closed:k.x};
    const last=d.candles.at(-1);
    if(last && last.time===c.time)d.candles[d.candles.length-1]=c;
    else d.candles.push(c);
    if(d.candles.length>500)d.candles.shift();
    d.price=+k.c;
    if(c.closed){analyze(symbol);$("lastUpdate").textContent="Última atualização: "+new Date().toLocaleTimeString("pt-BR");}
    renderCard(symbol);
  };
  ws.onerror=()=>setConnection("off","Erro na conexão");
  ws.onclose=()=>{setConnection("off","Reconectando...");setTimeout(connect,4000);};
}
async function start(){
  createCards();SYMBOLS.forEach(initStore);
  await Promise.all(SYMBOLS.map(async s=>{try{await loadHistory(s);}catch(e){const el=document.getElementById(`card-${s}`);if(el)el.querySelector(".details").textContent="Falha ao carregar histórico";console.warn(s,e);}}));
  connect();
}
start();
