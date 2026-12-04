# Evidências do relatório técnico

Coleta em **13/11/2026**, sobre a versão `9c45c8f`. O relatório está em [`../relatorio.tex`](../relatorio.tex), com os mesmos cinco alunos e o professor Eduardo Mendes do modelo `eletronica.tex`.

## Arquivos

- `tempos_locais.json`: dez transições, valores individuais, ambiente e estatísticas. Média até estado estável na API: **878,9 ms**; média até atualização visível: **1.028 ms**. Esses tempos são do **simulador local**, sem MQTT.
- `testes.txt`: saída da suíte existente; **51 testes aprovados**.
- `estado_capturado.json`: estado da API na primeira coleta, incluindo eventos deliberadamente gerados no teste. As capturas finais foram refeitas pelos próprios botões de massa e acrescentaram duas movimentações de demonstração.
- `coletar.mjs`: script utilizado para a coleta cronometrada no Firefox por WebDriver BiDi.
- `capturar_figuras.mjs`: script utilizado para as capturas finais com os botões reais do painel, sem alterar o HTML ou os valores exibidos.
- `../figuras_relatorio/dashboard-normal.png`: captura completa do painel local com 220 peças.
- `../figuras_relatorio/dashboard-baixo.png`: captura da área superior do painel local com 35 peças e alerta ativo.
- `../figuras_relatorio/logo_uema.png`: logo fornecida pela equipe para a capa.
- `../figuras_relatorio/1_circuito_rodando.png`: circuito no Wokwi, com potenciômetro, LED de alerta e botão de falha.
- `../figuras_relatorio/2_dashboard_esp32_wokwi.png`: Wokwi e dashboard conectados via MQTT, com 78 peças, 390,7 g líquidos, tara de 351,6 g e mínimo de 50 peças; LED apagado.
- `../figuras_relatorio/3_dashboard_estoque_baixo.png`: mesma demonstração com 26 peças, 131,9 g líquidos, retirada de 52 peças registrada e LED/alerta ativos.

Os dados não representam consumo de um cliente. A instância da coleta local utilizou `127.0.0.1:8876` e banco temporário em `/tmp/stockweight-report-20261113.sqlite3`; os bancos normais em `data/` foram preservados. A equipe forneceu posteriormente as três capturas do Wokwi/MQTT e a logo. As capturas usam uma sessão e uma tara diferentes das medições locais; não houve cronometragem do percurso MQTT. O texto e as legendas distinguem os dois experimentos.

## Procedimento da medição

1. Iniciar servidor em modo local e com banco temporário separado; abrir o dashboard no Firefox.
2. Informar 100 g, aguardar leitura estável, definir massa unitária de 5 g e mínimo de 50 peças e aplicar tara.
3. Alternar dez vezes entre 1.100 g e 275 g, cujos saldos esperados são 200 e 35 peças.
4. Usar `performance.now()` antes da requisição de alteração de massa. Consultar a API aproximadamente a cada 20 ms até encontrar leitura estável com a quantidade esperada. Observar, também a cada 20 ms, quando a interface apresenta essa quantidade e a indicação de estabilidade, mantendo a consulta periódica normal do painel.
5. Preservar as observações em JSON e calcular média, mediana, mínimo, máximo e desvio-padrão amostral. O JSON guarda as estatísticas calculadas a partir das dez observações; o script de coleta registra os valores individuais.
6. Para as imagens finais, utilizar os botões de 1.200 g e 275 g e aguardar a atualização do painel. Usar tema diurno para facilitar a impressão.

A observação periódica de aproximadamente 20 ms limita a resolução dos instantes finais. Os resultados incluem estabilização e HTTP no mesmo computador; não medem atraso de internet, MQTT ou precisão física da pesagem.

Para reproduzir, os scripts exigem Node com `WebSocket` global e um Firefox iniciado com perfil temporário e `--remote-debugging-port 9222`. O servidor deve estar na porta 8876 e usar um banco descartável. `coletar.mjs` encerra o navegador ao terminar a sessão; reabrir o Firefox antes de executar `capturar_figuras.mjs`. A reprodução sobrescreve as evidências locais: fazer uma cópia desta pasta antes, se quiser conservar a coleta original.

## Compilação

Na pasta `docs/`, com uma distribuição TeX que inclua TikZ, executar duas vezes:

```bash
pdflatex -interaction=nonstopmode -halt-on-error relatorio.tex
pdflatex -interaction=nonstopmode -halt-on-error relatorio.tex
```

Também é possível enviar `relatorio.tex` e a pasta `figuras_relatorio/` ao Overleaf e selecionar pdfLaTeX. O logotipo `logo_uema.png` é opcional; a capa é gerada sem ele se não estiver presente. Não é necessário enviar os scripts e JSON para compilar.

O PDF foi gerado e conferido em **13/11/2026**, com **Tectonic 0.17.0**, compilador portátil obtido na publicação oficial e verificado por SHA-256. O executável ficou em `/tmp/stockweight-tectonic-bin/tectonic`; não foram instalados pacotes no sistema. Enquanto esse executável e o cache estiverem disponíveis, recompilar da raiz do projeto com:

```bash
/tmp/stockweight-tectonic-bin/tectonic --untrusted --only-cached --keep-logs --keep-intermediates --outdir docs docs/relatorio.tex
```

O Tectonic faz automaticamente as passagens necessárias para resolver referências. O `.tex` também mantém compatibilidade com pdfLaTeX. O PDF tem **16 páginas**, com duas páginas horizontais para as capturas completas de Wokwi e dashboard. A última compilação não apresentou avisos de LaTeX, referências indefinidas ou transbordamento de texto. O log de TeX está em `compilacao.log`. A capa, a arquitetura, a paginação, as capturas e a tabela de orçamento foram inspecionadas visualmente após a compilação.

## Custos informados

Em 13/11/2026, o usuário informou os preços pagos: **R$ 30 no kit célula de 5 kg + HX711, R$ 40 no ESP32 e R$ 10 no shield com bornes**, somando **R$ 80** nesses três itens. O relatório usa esses valores e identifica separadamente as reservas para os demais materiais. O total preliminar de materiais é **R$ 175–215**; com uma provisão hipotética de R$ 80 de montagem/configuração/calibração, o cenário de implantação fica em **R$ 255–295**, sem representar preço de venda nem gasto real total da equipe.
