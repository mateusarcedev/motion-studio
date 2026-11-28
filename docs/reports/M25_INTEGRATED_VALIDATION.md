# Missão 25 — validação integrada e maturidade funcional

**Resultado:** missão parcialmente concluída. As produções locais A/B e o caminho CLI/MCP em Node 24 foram demonstrados. O CI reproduziu diferenças CLI × MCP em Node 20 e Node 22, além de uma divergência same-machine em Node 22. O run completo seguinte passou, sem mudança de renderização entre os runs; isso não resolve a ocorrência intermitente, cuja causa segue desconhecida.
**Base:** `fbae624806e1869ae3ec3de4acc84ea9f779c264` em `main`, limpa e sincronizada no início.
**Execução final:** `m25-20261128-07`; runtimes locais Node 24.16.0, Python 3.14.5, FFmpeg 8.0.1 e Chromium 156.0.8078.4.
**Escopo remoto Doop em M25:** zero operações remotas; utilizamos somente o readback local que veio do piloto autorizado da M6.

## Resumo executivo

O Motion Studio produziu dois masters novos a partir de composições HTML/SVG frame-driven da campanha fictícia Herbário de Névoa. A campanha vertical foi renderizada a 1080×1920, 30 fps, por 15 segundos, com trilha sintetizada localmente. A peça institucional foi renderizada a 1280×720, 30 fps, por 30 segundos. Os dois MP4s finais passaram todos os checks técnicos de codec, dimensões, cadência, duração e decodificação; o master vertical também passou os checks de áudio e sincronização.

O cliente MCP oficial para Node descobriu as 30 ferramentas e schemas de entrada/saída. A mesma composição institucional foi produzida por CLI e MCP stdio: 900/900 PNGs, SHA-256 do MP4 e hash do stream de vídeo decodificado foram idênticos sob os mesmos parâmetros. Isso confirma este caminho e ambiente; a ocorrência intermitente continua aberta e sem causa raiz após nova reprodução no CI Node 22.

Na integração Doop, M25 importou localmente os seis frames do readback M6, normalizou a landing, validou 14 tokens locais, gerou storyboard com seis cenas e cinco navegações e validou um plano de exportação `DRY_RUN`. Nenhuma escrita remota foi chamada nesta missão. O round-trip remoto autorizado da M6 continua limitado às 35/35 operações já registradas; tokens globais, biblioteca de componentes, expansão de `<doop-use>`, upload de fontes e CAS atômico permanecem indisponíveis ou não homologados.

## Matriz de maturidade funcional

`VERIFIED` significa que uma execução ou artefato concreto foi inspecionado. `PARTIAL` indica que há caminho utilizável, mas o escopo ou a qualidade permanece limitado. Estados `EXPERIMENTAL`, `BLOCKED` e `NOT_IMPLEMENTED` são mantidos quando a capacidade não foi demonstrada no produto integrado.

| Capacidade | Estado | Evidência e limite observado |
|---|---|---|
| Planejamento criativo | PARTIAL | Briefs e storyboards de A/B foram preparados com Skills e fontes existentes. As Skills orientam o agente; Motion Core não inclui LLM nem planejamento autônomo. |
| Descoberta e seleção de Skills | PARTIAL | Catálogo, perfis e verificação de Skills existem. A descoberta em execução continua a cargo do host/agente; M25 não homologou um host específico. |
| Geração de storyboard | VERIFIED | `bridge_prototype_storyboard` gerou seis cenas e preservou cinco ações de navegação do frame `05-prototype`; resumo MCP e storyboard em [integrated.json](../../projects/mission-25/evidence/m25-20261128-07-integrated.json) e `out/m25-20261128-07/bridge/STORYBOARD.md`. |
| Composição de cenas | VERIFIED | A e B renderizadas com cinco cenas frame-driven; masters, imagens e contatos no [manifesto de artefatos](../../projects/mission-25/evidence/m25-20261128-07-artifact-manifest.json). |
| Sistema de design e elementos gráficos | VERIFIED | 14 tokens locais mapeados e importados; SVGs originais renderizados nos masters. Tokens globais do Doop não são acessíveis pelo MCP verificado. |
| Tipografia | VERIFIED | Hierarquia editorial, títulos e rótulos revisados nos frames finais. Nenhum upload de fonte externa foi necessário. |
| Animações e transições | VERIFIED | Desenho SVG por frame, deriva espacial e trocas editoriais nas produções finais; QA de mídia não encontrou cenas congeladas pelo limite temporal configurado. |
| Timeline | PARTIAL | Os masters distribuem cinco cenas por `totalFrames`. M25 não executou edição de timeline multifaixa sincronizada; o editor de reels permanece um pipeline relacionado, mas separado. |
| Áudio | PARTIAL | A recebeu trilha original por síntese aditiva offline e passou sincronismo/loudness. Não houve TTS, ingestão de gravação ou edição multifaixa nesta validação. |
| Assets externos | PARTIAL | Não foram baixados assets nem acessados providers. Os visuais de A/B são elementos vetoriais locais. A seleção/licença de assets externos não foi exercitada em M25. |
| Integração Doop | PARTIAL | Round-trip M6 limitado completou 35/35 operações e preservou os seis frames originais. Em M25, 6/6 readbacks foram importados localmente e exportação permaneceu em dry-run. Componentes/tokens globais e edição nativa de vídeo não são comprovados. |
| Renderização de previews | VERIFIED | Stills de cena/transição renderizados por Chromium, contatos finais extraídos dos MP4s e QA safe-zones MCP passou em 5/5 amostras. |
| Renderização final | VERIFIED | A: 450 frames, 1080×1920, H.264/yuv420p, AAC 48 kHz, 15 s. B: 900 frames, 1280×720, H.264/yuv420p, sem áudio conforme briefing, 30 s. |
| Exportações | PARTIAL | A CLI produziu MP4s locais. O Bridge validou o plano Doop sem executá-lo remotamente; no editor, vídeo é referencial/poster, não timeline nativa editável. |
| CLI | VERIFIED | A e B renderizadas pela CLI e verificadas por `qa frames` e `qa media`; `motion doctor --json` também passou na auditoria local. |
| MCP | VERIFIED | Cliente Node real em stdio descobriu 30 tools/schema, chamou Bridge/QA e renderizou B; paridade exata com a CLI nesta composição. |
| Controle de qualidade | PARTIAL | QA técnica dos dois masters passou. QA heurística de frames preserva WARNs de quadro quase uniforme/repetição; crítica visual humana continua necessária e está registrada abaixo. |
| Tratamento de erros | PARTIAL | Contratos e erros padronizados têm cobertura anterior em M6/MCP. M25 demonstrou caminhos bem-sucedidos; não fez uma nova injeção de falhas em todas as ferramentas. |
| Diagnóstico e observabilidade | VERIFIED | Doctor, relatórios de QA, hashes por frame/stream, métricas de chamadas e evidência de paridade estão disponíveis em `evidence/`. |

Nenhuma capacidade está marcada como `EXPERIMENTAL`, `BLOCKED` ou `NOT_IMPLEMENTED` nesta matriz porque todos os itens solicitados têm alguma implementação ou evidência anterior. As qualificações de maturidade aparecem como `PARTIAL`; isso não significa que um caminho não demonstrado esteja disponível.

**Paridade CLI × MCP (maturidade transversal): PARTIAL.** A composição B de M25 foi idêntica no ambiente local Node 24/FFmpeg 8. O CI registrou resultados diferentes no teste integrado de reel: falhou em Node 22.23.5/FFmpeg 6.1.1 e reapareceu em Node 20.20.2/FFmpeg 6.1.1; uma execução subsequente passou. Essas evidências impedem generalizar a igualdade para todos os runtimes e composições.

## Cenários executados

### A — filme vertical publicitário fictício

- 9:16, 1080×1920, 30 fps CFR, 450 frames, 15 segundos.
- Cinco beats originais recompostos da produção M6; ilustração SVG frame-driven e transições revisadas apenas nos derivados M25.
- Trilha original sintetizada localmente, sem samples, rede, serviço pago ou assets de terceiros.
- MP4: 944.906 bytes; H.264/yuv420p + AAC 48 kHz estéreo; SHA-256 `130f8b9e704adf25d23c5b5ac8bb529dc6ea86766b173e140f62e5f4d86a3e29`.
- QA de mídia: **15/15 PASS**. Duração 15.000 s; sync 0.000 s; silêncio inesperado 0%; loudness −27.6 LUFS; pico −18.1 dBFS; sem clipping, preto prolongado ou freeze ≥1.5 s.
- QA de frames: **WARN**. 450/450 presentes; animação detectada. Um dos 113 frames de inspeção, o frame 96, é quase uniforme para a heurística porque é um beat de transição dominado pelo fundo e pelo espécime SVG; foi inspecionado no contato e não é um frame corrompido. Permanecem também WARNs heurísticos de variação tonal e repetição visual (92% de gêmeos não adjacentes; 41 pares adjacentes sem pausa marcada).
- Crítica visual do MP4: identidade coesa e legível nos cinco quadros narrativos; a transição observada mantém somente o espécime durante a troca do texto. A peça tem registro editorial calmo; as métricas de repetição justificam manter a maturidade de QA como parcial.

Evidências finais: [QA frames A](../../projects/mission-25/evidence/m25-20261128-07-a-frames-qa.md), [QA media A](../../projects/mission-25/evidence/m25-20261128-07-a-media-qa.md), [contato extraído do MP4 A](../../projects/mission-25/evidence/m25-20261128-07-a-mp4-contact-sheet.png).

### B — motion design institucional

- 16:9, 1280×720, 30 fps CFR, 900 frames, 30 segundos; cinco cenas de seis segundos.
- Hierarquia editorial, cinco composições SVG, linhas/pétalas frame-driven, deriva de arte e troca sequencial de texto.
- Áudio ausente por decisão explícita do briefing desta produção.
- MP4: 1.096.102 bytes; H.264/yuv420p; SHA-256 `fc1b1ffd22fb381d9a64ee3ab4873dc7258c3cf785fdf2af3c2dd7c917d49fd0`.
- QA de mídia: **10/10 PASS**. Duração 30.000 s, cadência 30 fps, 900 frames decodificados, sem trechos pretos prolongados e sem freeze ≥1.5 s.
- QA de frames: **WARN** somente em variedade visual: 99% dos frames amostrados têm um gêmeo não adjacente e 13 pares adjacentes idênticos; contagem, contraste, escuridão, presença de movimento e integridade passaram.
- Crítica visual do MP4: texto integral, layout e identidade mantêm-se nos cinco tempos narrativos; os contatos mostram espécimes e títulos enquadrados. A variedade visual ao longo de 30 segundos é a principal limitação qualitativa observada.

Evidências finais: [QA frames B](../../projects/mission-25/evidence/m25-20261128-07-b-frames-qa.md), [QA media B](../../projects/mission-25/evidence/m25-20261128-07-b-media-qa.md), [contato extraído do MP4 B](../../projects/mission-25/evidence/m25-20261128-07-b-mp4-contact-sheet.png).

### C — Doop Design Bridge

O estado remoto é o do piloto M6; M25 não alterou o canvas nem realizou chamada remota. No canvas autorizado, a M6 concluiu 35/35 operações (cinco uploads sintéticos, 15 criações e 15 capturas/readbacks), preservando os seis frames originais e fechando com 21 frames. Quatorze dos 15 frames novos tiveram SHA-256 igual ao HTML planejado. Um frame refletiu serialização diferente e edição atribuída ao usuário; o conteúdo foi relido sem sobrescrita. A revisão visual foi humana e não usou SSIM.

Na validação local M25, o cliente MCP importou 6/6 readbacks; o `DesignIR` foi validado, a landing normalizada, 14 tokens locais importados e o storyboard preservou cinco ações de protótipo em seis cenas. Safe-zones passou em cinco amostras. O plano `Motion-to-Design` foi `DRY_RUN`, `executed:false`; classificou HTML como editável após sanitização e vídeo como referencial. Nenhuma operação do Doop foi chamada em M25.

`svg_validate` retornou `WARN` sem erros ou avisos de detalhe no objeto capturado, portanto a validação SVG permanece parcial. A leitura de componentes em M6 não expandiu `<doop-use>` em `04-components`; aparência e reutilização de biblioteca real não foram comprovadas. O HTML importado remove scripts inline (`SCRIPT_STRIPPED`) e transições CSS não determinísticas. A landing validada pelo target web foi responsiva em cinco viewports; o artboard no Doop continua de dimensões fixas.

Referências: [relatório M6](MISSION_23_M6_REPORT.md), [readback](../../projects/m6-herbario-de-nevoa/evidence/doop-lab/doop-frames-readback.json), [ledger de operações](../../projects/m6-herbario-de-nevoa/evidence/doop-lab/motion-to-design/execution-evidence.json), [evidência de Bridge desta execução](../../projects/mission-25/evidence/m25-20261128-07-integrated.json).

### D — CLI e MCP

O cliente usado foi `@modelcontextprotocol/client` com `StdioClientTransport`. Foram descobertas **30/30 ferramentas**, cada qual com schema de entrada e saída. O MCP executou importação Bridge, normalização, storyboard, validação SVG, `qa_safe_zones` e renderização da composição institucional B.

Comparação de paridade: 900 frames, 30 fps, 640×360, scale 1, seed 23, CRF 18, sem áudio. Os dois lados produziram 900 PNGs com SHA-256 por arquivo iguais. O MP4 teve SHA-256 idêntico `fa95d7f506ff539a1805553f94323a000cd3cd7ec78f763b4a1cd1b2eda93568`; o stream de vídeo decodificado (900 frames) teve SHA-256 agregado idêntico `58f3645124a0d98ea61698d0bba7d0925cb444faf351663a0d0906a3f0790b5c`. A primeira divergência foi `null`. A renderização de frames levou 55.605 ms pela CLI e 55.765 ms no handler MCP.

Essa aprovação mostra a paridade da composição e dos parâmetros testados neste runtime Node 24.16.0/FFmpeg 8.0.1/Chromium 156. Não resolve a ocorrência Node 22/FFmpeg 6.1.1, reproduzida no CI M25 abaixo: ela permanece **ABERTA, sem causa raiz identificada**. Não houve retry para transformar divergência em sucesso.

## Reproduções do incidente de paridade no CI

O run [46168046569](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569) reproduziu a divergência no job Node 22, em tests/mcp_parity.test.mjs:126. O job registrou 381 testes aprovados, 1 falha e 2 skips preexistentes, em 35 arquivos. Os jobs Node 20 e Node 24 passaram; Python independente, Skills/catálogo e determinismo também passaram. O release gate manual foi ignorado.

O ambiente capturado foi Node 22.23.5 / V8 12.4.254.21-node.57, Ubuntu 24.04, AMD EPYC 9V74 com 4 vCPUs, concorrência 1 e FFmpeg 6.1.1-3ubuntu5. O teste não registrou versão de Chromium. Entrada (SHA-256 3e3df029a4ef4dbad5666e3a6f79ae0f1cabf468aebf2b40661eb3938c7b1e2b), timeline, voz WAV, preview, legendas ASS e três segmentos tiveram hashes iguais entre CLI e MCP. Os arquivos segments.txt diferem apenas pelos caminhos dos workspaces. Os argumentos FFmpeg do estágio final são iguais após normalizar paths e nomes temporários.

A comparação final marcou video.decoded, video.packets e container como diferentes; os streams de áudio permaneceram idênticos. Ao decodificar os MP4s originais do artefato com o FFmpeg local 8.0.1, 5 dos 183 frames diferem (índices 74–78). O hash agregado do vídeo decodificado foi 3f488e55be49084ddc10977653e4b4f51665393d358bc268121a9344d9313a2e no CLI e 583ba61ea52105ec30674e07676079092efe99683eb8a0249c1768a002a71dac no MCP; áudio decodificado e pacotes foram iguais.

O replay focado foi executado duas vezes a partir dos intermediários preservados de cada lado. No host Node 24.16.0/FFmpeg 8.0.1, CLI e MCP produziram em todas as tentativas o mesmo MP4 (SHA-256 67e573796ed246a09c8ed7526cdf6a9d0ad7e9f72f7c3957411c6539660bb3d4) e hashes iguais para todos os streams. Com a opção de incidente esperado, os resultados foram INCONCLUSIVE, pois a diferença não reapareceu nesse ambiente. Isso não explica nem resolve a falha Node 22/FFmpeg 6.

O artefato completo do CI, mcp-parity-node22 (ID 15272686318, 70.458.223 bytes, expira em 2026-12-28), pode ser baixado no [run do GitHub Actions](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569). Os diagnósticos versionados estão em [environment.json](../../projects/mission-25/evidence/m25-20261128-07-node22-ci-parity/environment.json), [parity-report.json](../../projects/mission-25/evidence/m25-20261128-07-node22-ci-parity/parity-report.json) e [captura FFmpeg codificada](../../projects/mission-25/evidence/m25-20261128-07-node22-ci-parity/ffmpeg-commands-evidence.json). A cópia integral do artefato e os MP4s do replay permanecem no diretório out ignorado pelo Git. O [resumo da captura e do replay](../../projects/mission-25/evidence/m25-20261128-07-node22-ci-parity/README.md) registra os hashes dos arquivos versionados.

As evidências localizam a divergência no resultado final de vídeo, depois de entradas e intermediários equivalentes, mas não estabelecem por que o FFmpeg 6 produziu pixels ou pacotes diferentes entre as duas execuções. Não alteramos código, parâmetros de qualidade ou critérios de comparação com base apenas nesta localização.

### Falha de determinismo entre renderizações no CI

O run posterior [46169762678](https://github.com/mateusarcedev/motion-studio/actions/runs/46169762678), no commit `b212e9d`, também falhou no job **Determinismo (mesma máquina)**. O artefato de 66.766.275 bytes (ID 15273277277, SHA-256 `17747b262931df1f4f88603ae11fc273d2ffb1a2c7b411ffa4ea6fe4f9a2c61f`, expira em 2026-12-28) registra Node 22.23.5, FFmpeg 6.1.1-3ubuntu5, Chromium 156.0.8078.4, AMD EPYC 9V45, quatro CPUs visíveis e concorrência 1. O job relata workspaces únicos e primeira divergência no estágio `final`.

Os segmentos 001–003, PNG do overlay, ASS/SRT/JSON de legendas e WAV de voz têm os mesmos hashes nas duas renderizações. Os 183 frames finais divergem nos índices 74, 77, 78 e 79 (PSNR de 107,04; 106,07; 104,03 e 104,03 dB). O hash agregado de vídeo decodificado e os pacotes de vídeo diferem; hashes de áudio decodificado e pacotes coincidem. O contêiner também difere. Esta falha é no gate de determinismo da mesma máquina, distinta da falha CLI × MCP do run anterior; a semelhança do estágio final não prova causa comum.

Executamos o replay focado já existente sobre cada conjunto `a` e `b`, com duas composições finais independentes por conjunto, Node 24.16.0 e FFmpeg 8.0.1-3ubuntu2. As quatro saídas tiveram SHA-256 `8571f77d5288dba168bd000656e9bf6c6e6e0b8c2b735eec2a2a97586caca1b2`; em cada replay os hashes de vídeo/áudio decodificados, pacotes e contêiner coincidiram, e os hashes de entrada permaneceram inalterados. Como o runtime difere do CI e o resultado não se reproduziu, o classificador retornou **INCONCLUSIVE** (exit code 2), não PASS nem evidência de resolução. Os relatórios locais estão em [replay A](../../projects/mission-25/out/m25-20261128-07-determinism-replay-node22-artifact-a/determinism-final-VjFRkS/report.json) e [replay B](../../projects/mission-25/out/m25-20261128-07-determinism-replay-node22-artifact-b/determinism-final-JcnghP/report.json); a cópia integral do artefato permanece sob `projects/mission-25/out/`, ignorada pelo Git. O resumo compacto e os hashes verificáveis estão em [determinism-ci-46169762678.json](../../projects/mission-25/evidence/m25-20261128-07-determinism-ci-46169762678.json).

Não foi feita nova investigação de causa raiz, não houve retry do gate e nenhum critério foi relaxado. A ocorrência de paridade CLI × MCP e a divergência interna de renderização permanecem abertas; os registros disponíveis não permitem afirmar que sejam o mesmo defeito.

### Reaparecimento CLI × MCP no Node 20

O run final [46183515296](https://github.com/mateusarcedev/motion-studio/actions/runs/46183515296), commit `5b022b1`, falhou em `tests/mcp_parity.test.mjs:63` no job Node 20.20.2/V8 11.3.244.8, Ubuntu 24.04 (kernel 7.0.0-1020-azure), AMD EPYC 9V74 com quatro CPUs, concorrência 1 e FFmpeg 6.1.1-3ubuntu5. A versão Chromium não foi capturada no artefato deste teste. A suíte Node 20 registrou 381 aprovados, uma falha e dois skips em 35 arquivos; a falha levou 49,75 s e a suíte 423,86 s.

O SHA-256 da entrada (`3e3df029a4ef4dbad5666e6a3f79ae0f1cabf468aebf2b40661eb3938c7b1e2b`) e os hashes de timeline coincidem. WAV de voz, preview, legendas ASS e os três segmentos codificados também coincidem. `segments.txt` difere somente pelos caminhos absolutos dos workspaces. Os argumentos finais de FFmpeg são iguais depois de desconsiderar esses caminhos e nomes temporários. A comparação marcou `video.decoded`, `video.packets` e `container` diferentes; os hashes de áudio decodificado e dos pacotes AAC são iguais.

Os MP4s CLI e MCP deste run são exatamente os mesmos dois artefatos já vistos no run Node 22 [46168046569](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569), mas atribuídos ao cliente oposto: agora CLI=`97b607…`, MCP=`280f33…`; naquele run CLI=`280f33…`, MCP=`97b607…`. O par já havia sido decodificado no run anterior, com cinco frames diferentes (74–78). A inversão observada não determina a causa nem qual camada a produz. O resumo, todos os hashes e os links dos artefatos estão em [node20-parity-ci-46183515296.json](../../projects/mission-25/evidence/m25-20261128-07-node20-parity-ci-46183515296.json); a cópia completa de 70 MB permanece em `projects/mission-25/out/`, ignorada pelo Git.

Executamos o replay focado sobre os diretórios CLI e MCP preservados, duas composições finais novas por origem. No host Node 24.16.0/FFmpeg 8.0.1, as quatro saídas tiveram SHA-256 `67e573796ed246a09c8ed7526cdf6a9d0ad7e9f72f7c3957411c6539660bb3d4`, com streams e contêiner idênticos dentro de cada replay e entradas inalteradas. Ambos retornaram **INCONCLUSIVE** (código 2), pois a diferença não reapareceu fora do ambiente Node 20/FFmpeg 6. Isso não fecha nem enfraquece o incidente.

### Repetição da divergência Node 22 no CI final

O run [46184829582](https://github.com/mateusarcedev/motion-studio/actions/runs/46184829582), no commit `ffc6ca5`, voltou a falhar em `tests/mcp_parity.test.mjs:63` no Node 22.23.5/V8 12.4.254.21, Ubuntu 24.04 com kernel 7.0.0-1018-aws, Intel Xeon 6975P-C, quatro CPUs visíveis, concorrência 1 e FFmpeg 6.1.1-3ubuntu5. Chromium não foi registrado no artefato. A suíte teve 381 aprovados, uma falha e dois skips em 35 arquivos. Os jobs Node 20/24, Python, Skills/catálogo e determinismo passaram; somente a matriz fica vermelha pela paridade Node 22.

A entrada (`3e3df029…`), timelines (`d706cf2c…`), WAV (`4a3bcef9…`), preview (`5e3e1254…`), ASS (`543ad567…`) e os três segmentos tiveram os mesmos hashes. `segments.txt` difere apenas pelos paths específicos dos workspaces; os argumentos finais do FFmpeg coincidem depois de normalizar paths/temporários. Os streams de vídeo e o contêiner diferem, enquanto áudio decodificado e pacotes coincidem. CLI produziu o MP4 `280f3345…` e MCP `97b607bb…`, o mesmo par e a mesma atribuição observados no primeiro run Node 22 [46168046569](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569); o run Node 20 [46183515296](https://github.com/mateusarcedev/motion-studio/actions/runs/46183515296) havia atribuído esses mesmos bytes ao lado oposto. Nenhuma causa é inferida. O [resumo com hashes](../../projects/mission-25/evidence/m25-20261128-07-node22-parity-ci-46184829582.json) referencia os artefatos completos copiados para o diretório `out/` ignorado pelo Git.

O replay focado CLI/MCP, duas novas composições por origem no host Node 24.16.0/FFmpeg 8.0.1, retornou **INCONCLUSIVE** para ambos os lados. As quatro saídas tiveram SHA-256 `67e573796ed246a09c8ed7526cdf6a9d0ad7e9f72f7c3957411c6539660bb3d4`; streams e contêiner coincidiram em cada lado, e os inputs permaneceram inalterados. O host não reproduz Node 22/FFmpeg 6; a ocorrência segue aberta.

## Artefatos e integridade

Todos os 1.350 PNGs de resolução final têm hash individual registrado. Os vídeos finais, HTMLs derivados, fontes M6, áudio, screenshots de contato e evidências QA estão resumidos em [m25-20261128-07-artifact-manifest.json](../../projects/mission-25/evidence/m25-20261128-07-artifact-manifest.json), incluindo tamanhos e hashes dos arquivos. Os MP4s completos e frames permanecem em `projects/mission-25/out/m25-20261128-07/`, ignorados pelo Git; o repositório versiona folhas de contato, QA e manifestos menores.

As cópias de preparação 01–06 foram iterações intermediárias descartadas do relatório final. O gerador e o run id 07 definem os derivados finais. Nenhum arquivo de projeto M6 foi alterado.

## Correções e limites remanescentes

- A crítica inicial identificou gaps/overlap nas transições dos HTMLs-fonte quando recompostos para durações M25. `prepare-scenarios.mjs` corrige **somente os derivados ignorados M25**: troca sequencial de cena/texto, interpolação local do fundo no vertical e movimento de SVG pelo frame. Não houve mudança nos renderers de produção nem nos arquivos-fonte M6.
- QA heurístico permanece com WARN em variação/repetição; não foram removidos limiares, suprimidos testes ou reinterpretados como PASS. A QA técnica completa dos MP4s está verde.
- Nenhum Doop write ou upload aconteceu em M25. O estado de `DRY_RUN` é consistente com a autorização desta etapa.
- Limitações externas Doop: tokens globais, biblioteca global, expansão `<doop-use>`, upload de fontes e compare-and-swap atômico; compatibilidade global e edição de vídeo permanecem parciais.
- Limites gerais: agentes/Skills roteiam a produção, mas o Motion Core não tem um planner LLM; os diretórios `creative-core/` e `packages/motion-core/` ainda coexistem com algumas capacidades sobrepostas; timeline multifaixa e providers/licenças externos não foram homologados neste cenário.

## Testes e CI

- `npm run test:changed -- --explain` selecionou 37 arquivos Node. Resultado do runner Node: **391 aprovados, 0 falhas, 0 skips**, execução 410,9 s; preparação 9,5 s; total do comando 420,5 s. O comando agregado encerrou com código 1 porque o Python local não tinha `pytest` e o verificador encontrou espaços finais em documentação recém-criada. Os espaços foram corrigidos e `git diff --cached --check` passou antes do commit. Para não repetir a seleção de mídia de sete minutos, o alvo Python selecionado foi rodado isoladamente após instalar `pytest 8.4.2` no `.venv` ignorado: **7 aprovados, 0 falhas, 0 skips**. Portanto a cobertura selecionada passou por runner, mas a invocação agregada original permanece registrada como FAIL de ambiente/validação documental, não como um `test:changed` totalmente verde.
- Instrumentação da seleção: 3.592 processos, 2.069 renderizações, 47 inicializações Chromium, 3.066 execuções FFmpeg, 223 ffprobe, 74 execuções Python, 15 subprocessos MCP e 290 fixtures temporárias; pico RSS observado 219.776 KB. Cinco arquivos mais lentos: `reel_editor.test.mjs` (261,6 s), `mcp_parity.test.mjs` (175,4 s), `reel_voice2.test.mjs` (171,8 s), `reel_captions2.test.mjs` (156,6 s) e `installer.test.mjs` (75,1 s). A seleção conservadora foi muito maior do que um ciclo cotidiano de dois minutos; não foi repetida.
- `node --check` dos dois scripts de cenário passou antes da produção. QA audiovisual dos masters: mídia 15/15 e 10/10 PASS; QA de frames mantém WARN conforme detalhado nas seções A/B.
- `test:quick` não foi repetido porque a seleção executou uma cobertura maior, incluindo suítes de QA, MCP, paridade, reel e áudio. `test:ci`, `test:py` completo, release gate, empacotamento e homologações externas não foram executados localmente. A validação ampla foi delegada ao CI da matriz Node 20/22/24 e jobs independentes existentes; nenhum pacote foi publicado.
- As métricas locais foram preservadas em [validation-metrics.json](../../projects/mission-25/evidence/m25-20261128-07-validation-metrics.json). O diretório de masters e frames permanece ignorado pelo Git.

**CI remoto:** [46168046569](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569) falhou paridade Node 22; [46169762678](https://github.com/mateusarcedev/motion-studio/actions/runs/46169762678) falhou determinismo same-machine; [46182585210](https://github.com/mateusarcedev/motion-studio/actions/runs/46182585210) passou em todos os jobs não manuais; [46183515296](https://github.com/mateusarcedev/motion-studio/actions/runs/46183515296) voltou a falhar paridade Node 20; [46184829582](https://github.com/mateusarcedev/motion-studio/actions/runs/46184829582) voltou a falhar paridade Node 22; e [46185886017](https://github.com/mateusarcedev/motion-studio/actions/runs/46185886017), no commit `97af4ba`, passou Node 20/22/24, Python, Skills/catálogo e determinismo. Nenhuma correção de renderização ocorreu entre a falha e esse PASS; ele não fecha os incidentes. O gate manual de release foi ignorado nos seis runs. A ocorrência continua aberta e M25 permanece **PARCIAL**. Sem release ou publicação npm.

## Próximas recomendações

1. Melhorar variedade temporal e avaliar as heurísticas de QA com beats editoriais explicitamente marcados, sem enfraquecer os critérios existentes.
2. Manter a ocorrência de paridade aberta e instrumentada; usar o replay focado apenas sobre reproduções e evidências preservadas, sem tratar um resultado inconclusivo ou um CI verde isolado como resolução.
3. Manter a homologação Doop limitada a recursos expostos pelo MCP oficial; resolver componentes, tokens, fontes ou CAS somente quando o fornecedor disponibilizar contratos documentados.
4. Evoluir timeline e exportações como um fluxo integrado quando evidências do produto indicarem necessidade; nesta missão não se adicionou um segundo motor nem adapter específico.

## Classificação final

**PARCIAL.** A validação local de A/B, a chamada real do cliente MCP, o readback local do Bridge e a paridade da composição B em Node 24 passaram. O CI de Node 22 reproduziu a diferença de saída final; o replay focado em Node 24/FFmpeg 8 foi inconclusivo para aquele ambiente. M25 não declara resolução nem aprovação integral de CI. A ocorrência segue aberta e instrumentada.
