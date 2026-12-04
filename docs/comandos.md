# Principais comandos — StockWeight

Referência para o terminal Linux. Atualizada em **13/11/2026**.

## Entrar na pasta do projeto

```bash
cd /home/dynnob/repos/microP2
```

Executar os comandos abaixo a partir dessa pasta. Em outro computador, ajustar o caminho. Os comandos `.venv/bin/python` usam diretamente o ambiente virtual do projeto.

## Iniciar o site conectado ao Wokwi

Usar para demonstrar a comunicação com o dispositivo:

```bash
.venv/bin/python -m app.server --mode mqtt
```

Abrir [http://localhost:8765](http://localhost:8765) no navegador e iniciar o ESP32 no Wokwi pelo botão verde ▶. Aguardar **ESP32 conectado** no dashboard. Alterar a massa pelo potenciômetro do Wokwi.

No painel, selecionar/cadastrar o material → **Preparar contagem** → tarar o recipiente vazio → pesar uma amostra e usar **Aprender peso por peça** → colocar o lote completo → **Iniciar monitoramento**. A preparação não gera movimentações; cada material salva massa unitária e mínimo e possui histórico filtrável. Ao trocar de material ou reiniciar o ESP32, preparar novamente. Para receber esse fluxo, atualizar `sketch.ino` com a versão gerada por `python3 scripts/prepare_wokwi.py --mqtt`, reiniciar o servidor e recarregar o navegador com `Ctrl+Shift+R`.

Manter o terminal aberto enquanto usa o site. Para encerrar o servidor, pressionar **Ctrl+C** nesse terminal. Para reiniciar, encerrar e executar o comando novamente.

## Iniciar o site com o simulador local

```bash
python3 -m app.server
```

Abrir [http://localhost:8765](http://localhost:8765). Nesse modo, usar os controles de massa do dashboard; ele funciona sem broker e sem controlar o Wokwi. Requer Python 3.10 ou superior e `g++` com suporte a C++11. O suporte MQTT é instalado separadamente na preparação inicial.

## Usar outra porta

Se a porta 8765 estiver ocupada, iniciar o modo desejado na porta 8766:

```bash
.venv/bin/python -m app.server --mode mqtt --port 8766
```

Para o simulador local:

```bash
python3 -m app.server --port 8766
```

Abrir [http://localhost:8766](http://localhost:8766).

## Preparar o ambiente virtual e as dependências

Usar na preparação inicial ou ao levar o projeto para outro computador:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-mqtt.txt
```

O pacote instalado para MQTT é `paho-mqtt`. Para manter o sketch já salvo no Wokwi funcionando em outro computador, copiar também `data/mqtt.json`, que contém o broker e o prefixo de tópicos usados pelo dispositivo.

## Gerar os arquivos para o Wokwi

Versão com Wi-Fi e MQTT:

```bash
python3 scripts/prepare_wokwi.py --mqtt
```

Copiar os conteúdos gerados para as abas correspondentes do projeto no Wokwi:

| Arquivo local | Aba no Wokwi |
|---|---|
| `build/wokwi/sketch.ino` | `sketch.ino` |
| `build/wokwi/diagram.json` | `diagram.json` |
| `build/wokwi/libraries.txt` | `libraries.txt` |

Gerar após alterar o firmware ou a configuração MQTT. O comando prepara os arquivos localmente; a cópia para o Wokwi é manual. Os arquivos originais do firmware ficam em `firmware/stockweight/`.

Versão sem Wi-Fi/MQTT, para teste apenas no monitor serial:

```bash
python3 scripts/prepare_wokwi.py
```

Esse último comando sobrescreve os arquivos de `build/wokwi/` com a versão offline. Para voltar à versão conectada, gerar novamente com `--mqtt` e atualizar o Wokwi.

Alterar somente o layout ou os temas do dashboard não exige gerar o firmware nem copiar novamente o sketch para o Wokwi.

## Testar a conexão com o broker MQTT

```bash
python3 scripts/check_mqtt.py
```

O resultado `MQTT OK` indica conexão aceita pelo broker. O diagnóstico testa DNS, IPv4/IPv6 e a confirmação MQTT; não testa se o ESP32 está publicando. O usuário confirmou funcionamento pela internet do celular após falha na rede da faculdade.

Testar um broker alternativo, sem mudar a configuração do projeto:

```bash
python3 scripts/check_mqtt.py --broker broker.emqx.io
```

Somente se decidir trocar o broker após o diagnóstico:

```bash
python3 scripts/prepare_wokwi.py --mqtt --broker broker.emqx.io
```

Esse comando salva a troca em `data/mqtt.json`. Copiar o novo sketch para o Wokwi e reiniciar tanto a simulação quanto o servidor Python. Para voltar ao Mosquitto, repetir o procedimento com `--broker test.mosquitto.org`.

## Executar os testes automatizados

```bash
python3 -m unittest discover -v
```

Os testes usam bancos temporários, o núcleo C++ e cliente MQTT em memória. Não comprovam funcionamento físico do HX711 nem disponibilidade do broker na internet.

Na conferência de **13/11/2026**, os **51 testes passaram**. Se houver Node.js instalado, também é possível verificar a sintaxe dos arquivos do frontend:

```bash
node --check app/static/app.js
node --check app/static/theme.js
```

Essas checagens não executam o navegador. Node.js é opcional para essa verificação e não é requisito para iniciar o site.

Compilar o simulador nativo manualmente, se necessário:

```bash
python3 scripts/build_simulator.py
```

O servidor no modo local também compila esse executável automaticamente quando necessário.

## Usar um banco separado para ensaio

Modo MQTT:

```bash
.venv/bin/python -m app.server --mode mqtt --database data/ensaio-mqtt.sqlite3
```

Simulador local:

```bash
python3 -m app.server --database data/ensaio-local.sqlite3
```

O arquivo indicado será criado se ainda não existir. Reutilizar o mesmo nome preserva o histórico desse ensaio. Esses comandos não apagam os bancos padrão: `data/stockweight-mqtt.sqlite3` e `data/stockweight.sqlite3`. No modo MQTT, os comandos de configuração continuam sendo enviados ao ESP32 conectado.

## Comandos do monitor serial do Wokwi

Enviar no monitor serial, a 115200 baud, um comando por linha, terminando com Enter:

| Exemplo | O que faz / condição de uso |
|---|---|
| `prepare preparacao-1` | Entra em preparação sem movimentos nem alerta, remove a tara anterior e mantém a conversão de massa. |
| `tare tara-1` | Tare com o recipiente vazio e a leitura estável. |
| `reset_tare reset-tara-1` | Remove a tara, inclusive quando a massa está abaixo da tara anterior. Depois aguarde estabilizar e tare corretamente. |
| `minimum minimo-1 50` | Define estoque mínimo de 50 peças. |
| `unit unidade-1 5` | Define massa unitária de 5 g. |
| `calibrate calibracao-1 500` | Após tarar e adicionar uma massa de referência de 500 g, calibra a escala. |
| `sample_unit amostra-1 10` | Após tarar e colocar 10 peças, calcula a massa unitária da amostra. |
| `start_monitoring inicio-1` | Com tara aplicada e leitura estável, usa o lote atual como estoque inicial. No dashboard, o comando inclui a preparação esperada. |

Os exemplos têm pré-condições diferentes; não enviar todos como uma sequência automática. Usar um identificador novo em cada nova operação (`tara-2`, `minimo-2` etc.), pois comandos recentes repetidos com o mesmo identificador são deduplicados. No dashboard, os identificadores são gerados automaticamente.

Ao usar o banco de materiais, preparar/iniciar pelos botões do dashboard para associar os eventos ao perfil. Comandos diretos do monitor serial não cadastram essa associação no notebook.

## Git: consultar alterações, fazer commit e push

Ver o que mudou:

```bash
git status
git diff
```

Após revisar as alterações, adicionar, criar um commit e enviar:

```bash
git add .
git commit -m "docs: atualiza documentação de uso"
git push origin main
```

Trocar a mensagem para descrever a alteração real, seguindo Conventional Commits: `feat:`, `fix:`, `docs:` ou `chore:` conforme o caso. O comando `git add .` adiciona todas as alterações não ignoradas da pasta atual; conferir antes de executar.

Consultar os últimos commits:

```bash
git log -5 --oneline
```

Conferir a diferença entre a branch local e a referência remota já conhecida:

```bash
git rev-list --left-right --count HEAD...origin/main
```

O resultado `0 0` indica igualdade com a referência local `origin/main`; esse comando não consulta o GitHub. Na conferência após o push, o último commit é **`9c45c8f` — `feat(ui): simplifica painel e adiciona alternância de tema`**.

**A pasta `docs/` está ignorada pelo Git**, assim como `data/` e `build/`. Este arquivo e as demais alterações de `docs/` permanecem locais e não entram em `git add .`, por decisão do usuário.

## Tema e recarregamento da interface

O painel abre no modo noturno se não houver preferência salva. O switch **Noturno/Diurno** fica no topo e não exige comando no terminal. A escolha é guardada no navegador, na chave `stockweight-theme`, para aquela origem/porta.

Após atualizar o projeto, encerrar o servidor antigo com **Ctrl+C**, iniciar de novo no modo desejado e atualizar o navegador com **Ctrl+Shift+R**. Isso é necessário ao receber a versão que acrescenta a rota `/theme.js`; somente atualizar o navegador não acrescenta rotas a um processo Python antigo.

Se a tela não atualizar, conferir a pasta do terminal, a porta/endereço do navegador e se o processo antigo foi encerrado. Em ferramentas de desenvolvimento do navegador, a aba Rede deve mostrar resposta 200 para `/app.js`, `/theme.js`, `/styles.css` e `/api/state`. Abrir `/api/state` diretamente é uma checagem da API; isso não comprova, sozinho, que o JavaScript foi executado na página.

## Controles com os nomes atuais

- **Entrada de peso:** controles de teste do modo local. No modo MQTT, a área mostra **ESP32 no Wokwi**, e o peso muda pelo potenciômetro.
- **Ajustes da balança:** **Tarar balança**, massa unitária e mínimo; **Calcular massa por peça** e **Calibração com peso conhecido** são expansíveis.
- **Registro de movimentações:** tabela principal; expandir **Gráfico das últimas leituras** para ver o canvas.
- **Exemplo de cálculo da autonomia:** dados fictícios em seção separada; não é uma importação para o histórico monitorado.

O layout aprovado não tem barra lateral nem menus de Estoque/Movimentações/Configuração. Se eles reaparecerem, conferir os arquivos e o commit antes de substituir o frontend: o estado aprovado está em `9c45c8f`.
