# Smart Trade AI — Binance Spot (versão inicial)

Este projeto é um protótipo web estático para Android e computador. Ele consulta **somente dados públicos** da Binance Spot, exibe seis ativos e calcula sinais técnicos experimentais.

## Configuração incluída
- BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT, XRPUSDT e DOGEUSDT
- Candles de 1 minuto (M1)
- Perfil conservador
- Indicadores EMA 9/21/50, RSI 14, MACD e volume
- Confirmação direcional simples com candles agregados de 5 e 15 minutos
- Estados COMPRA, VENDA e AGUARDAR
- Nenhuma execução de ordens

## Segurança e limitações
- Não pede chave API, senha ou acesso à conta Binance.
- Não contém chamadas de criação, cancelamento ou alteração de ordens.
- Não faz saques.
- Sinais são experimentais, não são recomendações e não garantem lucro.
- O critério de sinal é uma regra inicial demonstrativa. Deve ser validado com backtest, custos, slippage e dados suficientes antes de qualquer uso decisório.
- A primeira versão usa APIs públicas da Binance. A disponibilidade pode variar por região, rede, limites ou mudanças da API.
- O indicador de variação exibido é calculado sobre o histórico carregado, não necessariamente a variação oficial de 24 horas.

## Como abrir no Android
1. Extraia o arquivo ZIP usando o gerenciador de arquivos do celular.
2. Abra `index.html` no Chrome.
3. Se o navegador bloquear requisições locais, publique os arquivos em uma hospedagem HTTPS estática, por exemplo GitHub Pages.
4. Não adicione chaves API. Não são necessárias.

## Publicar com GitHub pelo celular
1. Entre em https://github.com e crie uma conta ou entre na sua.
2. Crie um repositório público chamado `smart-trade-ai`.
3. Use **Add file → Upload files** e envie `index.html`, `styles.css`, `app.js` e `README-PTBR.md` (não envie a pasta ZIP).
4. Faça o commit.
5. Abra **Settings → Pages**.
6. Em Build and deployment, selecione **Deploy from a branch**, branch `main`, pasta `/ (root)` e salve.
7. Aguarde a publicação. O endereço aparecerá na área Pages.

## Como conferir
- O indicador superior deve mostrar "Dados conectados".
- Cada cartão deve exibir preço e candles.
- Se a conexão cair, o painel indicará reconexão.
- O painel nunca envia ordens.

## Estrutura
- `index.html`: estrutura da interface.
- `styles.css`: aparência responsiva.
- `app.js`: integração pública REST/WebSocket e cálculo dos indicadores.
- `README-PTBR.md`: instruções.

## Próximas melhorias antes de confiar nos sinais
1. Testes automatizados dos indicadores e dos sinais.
2. Tratamento robusto de desconexão, lacunas e relógio.
3. Backtest sem viés de antecipação (look-ahead bias).
4. Métricas por ativo e período: taxa de acerto, payoff, drawdown e número de sinais.
5. Fontes de notícias e calendário econômico com origem e horário.
6. Monitoramento de limites e termos de uso da Binance.
