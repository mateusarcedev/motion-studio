# Relatório M24C — Paridade, catálogo e estabilização

## Classificação

**Parcial.** A integridade do catálogo Python foi recuperada e validada. A divergência intermitente CLI × MCP continua **inconclusiva**: os artefatos localizam a diferença na composição final do vídeo, mas o replay focado não reproduziu os MP4s históricos e não revelou a causa. Não foi feita uma alteração no motor de renderização nem se declara a paridade resolvida. A aceitação final depende de identificar uma causa reproduzível, corrigi-la e confirmar a correção sob as condições problemáticas.

## Estado inicial

- Branch `main`, HEAD e `origin/main` em `3cfb15af6f55070dca7d010a603af8e3cd7e9bf8`; árvore inicialmente limpa.
- A validação abrangente anterior estava aprovada no run [46109037653](https://github.com/mateusarcedev/motion-studio/actions/runs/46109037653); M24B ainda registrava dois contratos Python bloqueados por fontes ausentes e o incidente de paridade em aberto.
- Foram lidos os contratos e instruções aplicáveis e preservada a política proporcional de [WORKFLOW.md](../WORKFLOW.md). M23 não foi repetida.

## Investigação da paridade CLI × MCP

### Execuções e artefatos históricos

| Run | Resultado relevante | Evidência |
|---|---|---|
| [45884408723](https://github.com/mateusarcedev/motion-studio/actions/runs/45884408723) | Incidente anterior na matriz Node 22; a divergência documentada afetou vídeo, enquanto áudio permaneceu igual. | Histórico de M24A e registro de CI. |
| [46106703492](https://github.com/mateusarcedev/motion-studio/actions/runs/46106703492) | Node 20 falhou; Node 22/24 passaram. | [Artefato 15248270932](https://github.com/mateusarcedev/motion-studio/actions/runs/46106703492/artifacts/15248270932), SHA-256 `dd39962c911d156a105df25ffedfcc813918c2afdd4e21109a3dbbab8a79651f`. |
| [46107491931](https://github.com/mateusarcedev/motion-studio/actions/runs/46107491931) | Todos os jobs passaram entre duas falhas de Node 20; a não reprodução não resolve o incidente. | Run de CI aprovado. |
| [46108296635](https://github.com/mateusarcedev/motion-studio/actions/runs/46108296635) | Node 20 voltou a falhar com os mesmos hashes por stream; demais jobs aplicáveis passaram. | [Artefato 15248339059](https://github.com/mateusarcedev/motion-studio/actions/runs/46108296635/artifacts/15248339059), SHA-256 `63c54df55dc7250fe7fdf2f780cea5f3278b2e1245e422601587c8d4a3274950`. |
| [46109037653](https://github.com/mateusarcedev/motion-studio/actions/runs/46109037653) | CI abrangente aprovado no baseline desta missão. | Não apaga as falhas intermitentes anteriores. |

Nos runs 46106703492 e 46108296635, os artefatos CLI e MCP concordam byte a byte nas entradas/timeline, WAV de voz, captions e três segmentos MP4 intermediários. Os MP4s finais diferem:

| Métrica do vídeo final | CLI | MCP |
|---|---|---|
| SHA-256 do contêiner | `97b607bb476566d4f8b03e26581e28a8977ec9ef984c90856ef11bf10e0d12e0` | `280f3345c8586ba5fcb235c4f812f4bc3aabe5d0369597167d3be49a561694a0` |
| SHA-256 do vídeo decodificado | `583ba61ea52105ec30674e07676079092efe99683eb8a0249c1768a002a71dac` | `3f488e55be49084ddc10977653e4b4f51665393d358bc268121a9344d9313a2e` |
| SHA-256 dos pacotes de vídeo | `254e39693ed8545b0b8934b56edc9c078579bb2108fe9416ffb0f1c65aaa5de7` | `9f54c69ffc7da9ce19c9f0d6442b150491f629b7e7038437feb142ae5b458a53` |
| Áudio decodificado e pacotes de áudio | iguais | iguais |

Os relatórios históricos identificam FFmpeg `6.1.1-3ubuntu5`, 183 quadros a 30 fps e Node `v20.20.2` nos dois runs Node 20. A reprodução visual frame a frame feita localmente com FFmpeg 8 identificou diferenças nos quadros 74–77; no quadro 75, 4.888 pixels diferiram, com caixa delimitadora x=160–1079/y=410–1425 e delta RGB máximo 37; os quadros 74, 76 e 77 tiveram diferenças menores. Esta decodificação usa FFmpeg 8 e é somente uma análise posterior dos arquivos, não uma medição de hash decodificado no runtime histórico.

### Replay focado e hipóteses

O replay focado de M24A foi executado duas vezes de forma independente para cada origem CLI/MCP, sob Node 20.20.2 e FFmpeg 6.1.1. Os dois lados e as duas origens produziram o mesmo SHA-256 de saída `367558142379ea9a7d30d60920a3da3ac391f1cb1ce9f0b3544970420d56c11e`; os hashes das entradas ficaram inalterados. O resultado **não** é igual a nenhum dos dois MP4s históricos: comparado com cada original, o vídeo decodificado e os pacotes de vídeo diferem, embora o áudio continue igual. A mesma reprodução foi feita com os artefatos montados em `/artifacts` e no caminho absoluto original de GitHub Actions; o resultado foi o mesmo. Portanto, o replay é estável, mas não reconstitui a execução que falhou e não prova uma correção.

A matriz instrumentada de [46115140711](https://github.com/mateusarcedev/motion-studio/actions/runs/46115140711) aprovou CLI × MCP em Node 20/22/24, mas revelou saídas de conteúdo diferentes entre os runtimes. Os artefatos [Node 20 — 15251154565](https://github.com/mateusarcedev/motion-studio/actions/runs/46115140711/artifacts/15251154565), [Node 22 — 15251592183](https://github.com/mateusarcedev/motion-studio/actions/runs/46115140711/artifacts/15251592183) e [Node 24 — 15251362410](https://github.com/mateusarcedev/motion-studio/actions/runs/46115140711/artifacts/15251362410) confirmam:

| Runtime/ambiente | SHA-256 do contêiner | Vídeo decodificado | Pacotes de vídeo | Preview | Resultado CLI × MCP |
|---|---|---|---|---|---|
| Node 20.20.2 · Xeon 6975P-C · kernel AWS `7.0.0-1018` | `280f3345c8586ba5fcb235c4f812f4bc3aabe5d0369597167d3be49a561694a0` | `3f488e55be49084ddc10977653e4b4f51665393d358bc268121a9344d9313a2e` | `9f54c69ffc7da9ce19c9f0d6442b150491f629b7e7038437feb142ae5b458a53` | `5e3e12540632f124725d0060ad32dd9d2fe7b561e8b5360a51ddc84197a0576e` | idênticos |
| Node 22.23.5 · AMD EPYC 7763 · kernel Azure `7.0.0-1020` | `473a6718cf10774fe6fdb715074ffaeb75175d14b7cf61d1dd237a13fa1bb30a` | `374a776d4496c8367ff16508f689498d06e78d8c37ae4a58717fe979646d092a` | `e1c4a0a7c9f12ec34b09ccf94f854a1f23e7a983ff0c858ddeb9b5b3430426b1` | `05e7fe57b662abbd5b1033e1eefdda3eb8cdbb237763049eab89e816725aa954` | idênticos |
| Node 24.22.3 · Xeon 6975P-C · kernel AWS `7.0.0-1018` | igual a Node 20 | igual a Node 20 | igual a Node 20 | igual a Node 20 | idênticos |

Input SHA-256 (`3e3df029…`), timeline (`d706cf2c…`), WAV de voz (`4a3bcef9…`), captions (`543ad567…`) e áudio final (`6f3b78d6…`) são iguais nos três jobs. O build output completo do FFmpeg é idêntico nos três, assim como argv normalizado das quatro composições finais. Neste run, Node 20/24 usaram Intel/AWS e Node 22 usou AMD/Azure; essa diferença entre runtimes estava confundida com kernel/arquitetura. Os relatórios ainda não tinham hashes de cada `seg-*.mp4` para localizar o estágio em que a variação ocorria.

#### Replay instrumentado com hashes por segmento — 46160121733

O run [46160121733](https://github.com/mateusarcedev/motion-studio/actions/runs/46160121733), commit `3a7bf3bd8a0bccfaae1b50c05c99e2734472bead`, passou na matriz Node 20/22/24 e gerou diagnósticos compactos. Todos os jobs usaram Ubuntu/kernel `7.0.0-1018-aws`, Intel Xeon 6975P-C, quatro CPUs, concorrência 1 e FFmpeg `6.1.1-3ubuntu5` com build configuration idêntica. Os três inputs têm SHA-256 `3e3df029a4ef4dbad5666e6a3f79ae0f1cabf468aebf2b40661eb3938c7b1e2b`, timeline `d706cf2cf77540d7f506cbc2b52eb422b7264efde7c81fddbbd59aa01ddcbfe9`, WAV `4a3bcef909b72826a2e7f6b448dde7ea05b6ae4380c92ff55efd415a836301d0` e captions `543ad567ba1a0c0b5bd1941106d158bf577c9a1a8e648d852f92b4bd6bfc527a`.

| Saída | Node 20.20.2 | Node 22.23.5 | Node 24.22.3 |
|---|---|---|---|
| `seg-001.mp4` SHA-256 | `e017602e4f7fe4eac10b49cb961b832a3c22697ed036d6a05b91e552a2788c66` | igual | igual |
| `seg-002.mp4` SHA-256 | `0a5e346169b9d2abefc048f7c8f47efa42bb87f9fd76dbf018d091852d1330e9` | igual | igual |
| `seg-003.mp4` SHA-256 | `f6a1619591db3b6017a9b0fae5fcf6020c0d5cf5378c5264febdd235c34cb51c` | igual | igual |
| Preview SHA-256 | `5e3e12540632f124725d0060ad32dd9d2fe7b561e8b5360a51ddc84197a0576e` | igual | igual |
| Final container SHA-256 | `280f3345c8586ba5fcb235c4f812f4bc3aabe5d0369597167d3be49a561694a0` | igual | igual |
| Final decoded video SHA-256 | `3f488e55be49084ddc10977653e4b4f51665393d358bc268121a9344d9313a2e` | igual | igual |
| Final video packet SHA-256 | `9f54c69ffc7da9ce19c9f0d6442b150491f629b7e7038437feb142ae5b458a53` | igual | igual |
| Final decoded audio SHA-256 | `6f3b78d63b9a1d44f33b63c2208ca62b0b1e8bd7651bd847cdad421999d2bbc5` | igual | igual |
| Resultado CLI × MCP | identical | identical | identical |

Neste replay, intermediários e saídas finais foram idênticos entre CLI/MCP e entre as três versões Node. A variação entre Node observada em `46115140711` não se repetiu quando os runtimes executaram no mesmo tipo de runner/kernel; isso não identifica a causa da antiga divergência CLI × MCP. Relatórios: [Node 20 — 15269259102](https://github.com/mateusarcedev/motion-studio/actions/runs/46160121733/artifacts/15269259102), SHA-256 `b0d6d95ee1c00e109a935c175c2db910a51636b207f9e2c8254f95449940feae`; [Node 22 — 15270125241](https://github.com/mateusarcedev/motion-studio/actions/runs/46160121733/artifacts/15270125241), SHA-256 `9d8fa0536e4a2c80621045cbf79712b9115abf31705e711c0115e79c39320e38`; [Node 24 — 15269970510](https://github.com/mateusarcedev/motion-studio/actions/runs/46160121733/artifacts/15269970510), SHA-256 `9d7fac57ca1ab5748ca9fca3a055cd82441d8f4c471f7018985ed3c1ee341e66`. Cada artefato inclui ambiente e log de argv FFmpeg.

Hipóteses e evidência disponível:

- **Entradas, fontes e assets:** artefatos históricos confirmam igualdade das entradas, timeline, fonte Inter, WAV, captions e segmentos CLI/MCP. Isso desloca a primeira diferença observável para a composição final, sem explicar a divergência dentro dela.
- **Parâmetros FFmpeg:** os artefatos históricos guardam versão e parâmetros do render, mas não a linha de comando completa nem a configuração de build. Em execução local aprovada, CLI e MCP usaram argumentos finais equivalentes após normalizar PID, identificadores e caminhos temporários: AAC 192 kbit/s, 48 kHz, estéreo; vídeo libx264 high/yuv420p, CRF 18, preset medium, GOP 60, BT.709, 30 fps CFR, 183 quadros, quatro threads e flags bitexact. Isso é evidência do ambiente local, não dos processos históricos que divergiram.
- **Threads, concorrência e estado:** o teste executa CLI e MCP sequencialmente; no CI, `MOTION_TEST_CONCURRENCY=1`. As duas saídas têm workdirs e nomes temporários diferentes. Os registros antigos não retêm argumentos ou ambiente suficientes para testar todas as diferenças de estado/concorrência.
- **Tempo, FPS, timebase e pixel format:** 30 fps e 183 quadros estão registrados; os argumentos locais indicam CFR, yuv420p e BT.709. Não há captura histórica completa de timebase/argv para comparar as chamadas CLI/MCP que divergiram.
- **Node/plataforma:** as ocorrências históricas abrangem Node 22 e Node 20, com execuções verdes entre falhas. O run `46115140711` mostrou Node 22 com saída distinta em runner AMD/Azure; no run `46160121733`, Node 20/22/24 produziram hashes idênticos no mesmo tipo de runner Intel/AWS. Isso enfraquece a hipótese de defeito inerente a uma versão Node, mas a execução anterior confundia runtime e runner; a causa da antiga divergência segue desconhecida.
- **Codificação, timestamps, ordenação e cache:** os hashes de segmentos e o áudio iguais descartam divergência observável nessas saídas, mas os artefatos não capturam todos os timestamps internos, logs de chamadas ou estados de cache necessários para atribuição causal.

O teste `tests/mcp_parity.test.mjs` agora pode, quando `MOTION_MCP_PARITY_CAPTURE_FFMPEG=1`, registrar cada chamada FFmpeg, argumentos, diretório atual e ambiente (Node/V8, sistema/CPU, concorrência e saída completa de `ffmpeg -version`), além dos hashes SHA-256 dos segmentos preservados por `--keep-work`. O CI Node publica o resumo em sucesso e diagnósticos completos em falha. O workflow manual de replay aceita Node 20/22/24, executa todas as rodadas solicitadas sem mascarar falhas e copia os dados de cada rodada malsucedida antes de continuar. A instrumentação melhora a localização da primeira etapa divergente; **não corrige a causa nem enfraquece o teste exato**.

A execução focada [46114263098](https://github.com/mateusarcedev/motion-studio/actions/runs/46114263098) rodou o caso três vezes em Node 20; cada rodada passou 1/1, total 3/3, sem divergência. O runner reportou AMD EPYC 9V74 (quatro CPUs) e FFmpeg 6.1.1-3ubuntu5. Como a versão então publicada do workflow só retinha artefatos quando havia falha, essa execução verde não preservou as linhas FFmpeg; por isso a retenção compacta foi ampliada também aos sucessos no commit posterior de instrumentação.

Depois da ampliação, a execução [46115154691](https://github.com/mateusarcedev/motion-studio/actions/runs/46115154691) passou 1/1 em Node `v20.20.2`, V8 `11.3.244.8-node.38`, Ubuntu kernel `7.0.0-1018-aws`, Intel Xeon 6975P-C (4 vCPUs), concorrência 1 e FFmpeg `6.1.1-3ubuntu5`. Isso corresponde ao Node, modelo de CPU, quantidade de CPUs e versão FFmpeg registrados nos runs 46106703492/46108296635. O [artefato compacto 15251620960](https://github.com/mateusarcedev/motion-studio/actions/runs/46115154691/artifacts/15251620960) foi preservado por 30 dias; tamanho 10.498 bytes, SHA-256 do arquivo do artifact `3a4c0dedd8cf7441dda009b28306d0ca196981434a5fd319408085cd2862e466`.

No replay instrumentado foram capturadas 436 invocações FFmpeg. As quatro chamadas de concatenação final (preview/final por CLI/MCP) têm argv normalizado idêntico nos pares CLI/MCP. O comando final registrado usa AAC 192 kbit/s/48 kHz/estéreo e libx264 high, yuv420p, preset medium, CRF 18, GOP 60, BT.709, 183 quadros, 30 fps CFR, quatro threads e flags bitexact. O input tem SHA-256 `3e3df029a4ef4dbad5666e6a3f79ae0f1cabf468aebf2b40661eb3938c7b1e2b`, igual ao dos dois artefatos históricos; o hash de timeline também é igual (`d706cf2cf77540d7f506cbc2b52eb422b7264efde7c81fddbbd59aa01ddcbfe9`).

O vídeo decodificado e os pacotes de vídeo do replay atual têm os mesmos hashes do antigo resultado MCP (`3f488e55…` e `9f54c69f…`); seu hash de contêiner também coincide com aquele MCP (`280f3345…`). Isso diverge do resultado CLI histórico (`583ba61e…`, `254e3969…`, `97b607bb…`). O áudio atual permanece igual ao histórico nos dois lados. Assim, a observação agora isolada é: a reprodução do CLI/MCP na mesma classe de máquina reproduziu o valor MCP estável e não a saída CLI discrepante antiga; os argv e build configuration do erro histórico não foram retidos. A causa permanece inconclusiva e nenhum patch de render foi feito.

### Veredito da paridade

**INCONCLUSIVA / NÃO RESOLVIDA.** Não há causa raiz identificada, patch do renderizador ou teste de regressão associado a uma causa confirmada. Replays estáveis fora do runner problemático e CI verde isolado não cumprem os critérios de resolução. A pendência permanece para investigação focada se uma falha instrumentada registrar a primeira chamada/parâmetro divergente.

## Scripts Python e integridade do catálogo

O histórico Git local não continha os três scripts. A revisão upstream identificável [a38d04c3d5c298c851dbe5e6ee1965ee3de42cb5](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/commit/a38d04c3d5c298c851dbe5e6ee1965ee3de42cb5) adicionou os contratos correspondentes e está sob MIT. Foram restaurados `refresh-google-fonts.py`, `refresh-icon-catalog.py`, `evaluate-relevance.py` e seu helper puro `relevance_metrics.py`, com a licença upstream. O avaliador mantém o comportamento offline padrão; o refresh Google Fonts só usa rede no modo explícito `--live` e possui `--api-input` para uso offline.

O evaluator é executado de uma árvore vendorizada e achatada. Foi adicionado um fallback de resolução para esse layout sem alterar o caminho canônico upstream. Como o fingerprint oracle cobre o código do avaliador, os dois manifests agora apontam para o fingerprint resultante `ce3d0a3eb2d083056577297380cc2e2ba84d7940f8f8d6639e54151309d05b48`. Métricas, amostras, splits, fingerprint do runtime, floors, tolerâncias e casos bloqueados não foram alterados. A regressão executa o CLI sem API/rede e compara métricas/amostras/splits com o baseline aprovado.

| Teste/validação | Resultado local |
|---|---|
| `test_catalog_refresh.py` | 11/11 passaram; 3,20 s no runner oficial instrumentado. |
| `test_relevance_evaluator.py` | 13/13 passaram; 8,25 s, incluindo CLI offline e igualdade do baseline. |
| Runner pytest dos dois arquivos | 24 passaram, zero falhas/skips, 11,62 s total, 0,10 s de preparação; 34 processos observados, 23 fábricas de fixtures, zero FFmpeg/Chromium e pico RSS 357.376 KB. Executado em venv temporário com `scripts/test-requirements.txt`. |
| `npm run test:catalog:check` | 127 arquivos classificados; sem testes `blocked`. |
| `node --test tests/test_catalog.test.mjs` | 15/15 passaram; execução mais recente em 8,01 s. |
| `npm run skills:verify` | 17 Skills públicas, quatro registros de lock, licenças e hashes aprovados. |
| Compilação Python, `node --check tests/mcp_parity.test.mjs`, YAML dos dois workflows via Ruby, `git diff --check` | Passaram. |

O catálogo mantém **127 registros: 126 executáveis e um manual**, que continua sendo o smoke test Jianying por necessitar do app macOS e alterar a biblioteca do usuário. Os novos testes Python estão no job `python`, grupo `python-standalone`, com dependências explícitas em seus scripts de produção. A verificação de catálogo reverte para `blocked` se uma das implementações necessárias desaparecer; o seletor de impacto direciona alterações nos quatro scripts/helpers aos contratos respectivos.

## Preservação da eficiência da M24B

Os comandos `test:quick`, `test:unit`, `test:changed`, `test:integration`, `test:media`, `test:release`, `test:py:standalone`, `test:py:matrix`, `test:determinism:replay` e `skills:verify` foram preservados. As mudanças na seleção e na estrutura dos jobs de CI mantêm o fallback conservador de impacto desconhecido, a matriz Node e os jobs Python/Skills independentes.

`npm run test:changed -- --explain --dry-run` foi executado sobre o diff então composto por 18 caminhos e selecionou os 126 testes executáveis porque a alteração em workflows e no seletor é infraestrutura compartilhada. O modo `--dry-run` não iniciou testes. Nenhuma suíte completa local foi executada. A suíte integral abrangente fica no CI remoto.

As medições locais deste escopo não são uma comparação de suíte completa com o baseline M24B. O grupo restaurado, que antes estava bloqueado e portanto não tinha duração executável anterior, passou em 11,62 s no runner Python oficial. O replay independente de paridade levou 66,16 s e 78,36 s nas duas reproduções locais anteriores, ambas aprovadas em hardware diferente do CI. M24B permanece historicamente parcial no seu ponto de encerramento; os acompanhamentos desta missão registram o desbloqueio posterior sem reescrever a medição histórica.

O release gate não foi executado porque seus pré-requisitos locais não estavam satisfeitos: só Node 24 está instalado por asdf (Node 20/22 não estão disponíveis) e `npm whoami --registry=https://registry.npmjs.org/` retornou HTTP 401. O workflow também gera quatro tarballs em `dist/packages`, onde já existem artefatos 1.1.1, e sobrescreve o relatório padrão; esses arquivos foram preservados. A matriz Node foi validada no CI final, mas isso não substitui os pré-requisitos do release gate. Não houve `npm pack`, publicação, tag ou distribuição.

## Commits, CI e riscos

**Validação CI no primeiro push:** o run abrangente [46114253010](https://github.com/mateusarcedev/motion-studio/actions/runs/46114253010), SHA `1b99fe0bc3f3a9dc6cd13bf58ae4ff6a3114d3e9`, passou em todos os jobs executáveis. Node 20/22/24 passaram cada qual 382 testes centrais, com zero falhas e os dois skips já previstos; os quatro contratos Python de matriz passaram 61 casos em cada Node. Python independente passou 208 casos sem falhas/skips; Skills/catálogo e determinismo passaram; release gate foi ignorado.

**Validação da retenção compacta:** o segundo CI [46115140711](https://github.com/mateusarcedev/motion-studio/actions/runs/46115140711), SHA `646baa4ea7fa4b7199b68069cd3b335d719886ec`, também passou em Node 20/22/24, Python independente e matriz, Skills/catálogo e determinismo. Os testes Node centrais passaram 382/384 por runtime, com zero falhas e dois skips preexistentes; Python independente passou 208 casos. O release gate foi ignorado.

**Regressão da instrumentação e correção:** o push `f91f427` (run [46159262442](https://github.com/mateusarcedev/motion-studio/actions/runs/46159262442)) falhou nos três jobs Node porque a nova coleta de hashes chamava `readdir` sem importá-lo. O erro ocorreu após os renders e antes de gravar `parity-report.json` ou executar as asserções CLI × MCP; portanto, esse run não reporta diferença de render. A importação foi corrigida em `3a7bf3b`. O teste direcionado `MOTION_MCP_PARITY_CAPTURE_FFMPEG=1 node --test tests/mcp_parity.test.mjs` passou localmente (1/1, Node 24.16.0); seus três segmentos, vídeo decodificado, pacotes, áudio, preview e contêiner tiveram hashes idênticos entre CLI e MCP. O CI de seguimento [46160121733](https://github.com/mateusarcedev/motion-studio/actions/runs/46160121733) passou em todos os jobs aplicáveis: cada Node passou 382/384 testes (dois skips existentes), os contratos Python de matriz passaram 61/61 em cada runtime e Python independente passou 208/208. Skills/catálogo e determinismo também passaram; o release gate foi ignorado conforme os pré-requisitos já descritos.

Medições instrumentadas de CI no baseline M24B (run `46105820880`) e nos três runs M24C:

| Job | Baseline M24B | M24C `46114253010` | M24C `46115140711` | M24C `46160121733` |
|---|---:|---:|---:|---:|
| Node 20: suíte JS instrumentada | 356,52 s | 491,93 s (+38,0%) | 378,03 s (+6,0%) | 374,92 s (+5,2%) |
| Node 22: suíte JS instrumentada | 366,53 s | 368,61 s (+0,6%) | 525,56 s (+43,5%) | 377,29 s (+2,9%) |
| Node 24: suíte JS instrumentada | 364,06 s | 482,56 s (+32,5%) | 374,45 s (+2,9%) | 371,52 s (+2,0%) |
| Python independente | 94,23 s / 184 casos | 98,89 s / 208 casos | 102,67 s / 208 casos | 98,57 s / 208 casos |
| Skills Node | 193,30 s | 198,07 s (+2,5%) | 205,94 s (+6,5%) | 199,87 s (+3,4%); total com Vitest: 202,13 s |

Os principais arquivos lentos continuam `reel_voice2.test.mjs`, `mcp_parity.test.mjs` e `reel_editor.test.mjs`; no run final levaram aproximadamente 47–49 s, 45–46 s e 42–44 s. A suíte registrou 3.719 processos por matriz e RSS máximo de 200–230 MB. O CI completo levou 7 min 34 s, praticamente os 7 min 38 s do baseline M24B. As execuções M24C anteriores variaram mais (9 min 18 s e 9 min 59 s), inclusive por diferenças entre runners. A última execução retornou ao tempo do baseline, mas não prova uma otimização de código.

O primeiro CI usou a coleta FFmpeg preliminar e não publicou dados compactos quando a paridade passou. Os commits `972d9d0` e `646baa4` preservam relatório/hash, ambiente e argv em artefato compacto também nos sucessos. A execução focada confirmou o upload. A coleta de hashes por segmento foi validada em `46160121733`; o run `46159262442` detectou o import ausente, corrigido em `3a7bf3b`.

Commits M24C enviados à `main`: `f4d1a8b` (restaura utilitários de catálogo), `adf38e8` (reativa contratos Python), `fbd36f5` (diagnóstico FFmpeg), `1b99fe0` e `646baa4` (relatórios de evidência), `972d9d0` (diagnósticos de sucesso), `0154dc5` (hashes por segmento), `f91f427` (comparação entre runtimes) e `3a7bf3b` (corrige o import usado na coleta).

Riscos/pedências:

1. A divergência final de vídeo continua sem causa raiz e sem correção. O requisito de conclusão 1–3 da Missão 24C não está cumprido.
2. Os artefatos históricos não contêm as linhas FFmpeg nem o build configuration completos; a coleta de falha foi ampliada para capturar isso em ocorrências futuras.
3. O runner pytest na máquina de desenvolvimento não estava instalado. Os testes foram executados em ambiente virtual temporário usando as dependências versionadas; o CI remoto é a validação final de cobertura.
4. Jianying continua manual por depender de ambiente/app macOS.

A Missão 24C só pode ser classificada como **concluída** depois de uma causa reproduzível, correção com regressão, replays independentes aprovados em condições equivalentes e CI verde. Até lá, status parcial, sem retry usado como critério de sucesso.
