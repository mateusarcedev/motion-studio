# Determinismo de vídeo

## Garantia

**Idêntico na mesma máquina; visualmente igual entre máquinas.** Com os mesmos arquivos de entrada, configurações e versões das ferramentas, os renders feitos na mesma máquina devem produzir os mesmos quadros e áudio. CPUs, sistemas e builds de FFmpeg, Chromium, fontes ou codecs diferentes podem mudar a codificação e os valores exatos dos pixels; nesses casos, a expectativa é equivalência visual.

O gate de determinismo do CI renderiza duas vezes no mesmo job e compara os resultados nesse ambiente. Ele não compara renders feitos em máquinas diferentes nem serve como benchmark de CPU.

## Arquivos de render

Cada invocação usa um diretório de trabalho e caminhos temporários próprios. Etapas aguardam a conclusão da gravação antes de consumir os arquivos; arquivos finais e progresso são publicados por rename atômico depois de completos.

## Repetição focada do estágio final

Para investigar uma divergência que já está localizada na composição final, use intermediários preservados por `renderTimeline({ keepWork: true })` ou pelo artefato de CI `determinism-intermediates`:

```bash
npm run test:determinism:replay -- \
  --source=/caminho/para/render-preservado \
  --runs=4 \
  --evidence-dir=/caminho/para/evidencias \
  --expect-difference
```

O diretório de origem contém `reel.render.json`, `reel.timeline.json` e `reel.work/render-*/`. O replay executa somente a composição final e a medição de true peak; não repete análise de fonte, processamento de voz, codificação de segmentos, renderização Chromium ou pilotos M23. Cada tentativa recebe arquivos de saída e workdir novos. Os hashes de segmentos, overlays, áudio, legendas e fontes são registrados antes e depois para detectar alteração dos insumos. A comparação registra hashes decodificados e de pacotes por stream e o hash do contêiner; o relatório também guarda as linhas de comando FFmpeg e o ambiente local.

Os estados são distintos: `PASS` só é possível se todas as comparações forem legíveis e idênticas; `FAIL_CONFIRMED` requer uma diferença de mídia efetivamente comparada; `INCONCLUSIVE` cobre leitura ou execução incompleta e o caso em que `--expect-difference` não se reproduz. Códigos de saída: 0, 1 e 2, respectivamente. Um resultado inconclusivo ou uma repetição aprovada não encerra incidentes anteriores. Se o replay não encontrar a divergência, preserve-o como evidência de não reprodução naquele ambiente e mantenha o incidente aberto.

## Incidente intermitente preservado

O CI do run [45877470125](https://github.com/mateusarcedev/motion-studio/actions/runs/45877470125) registrou uma divergência no estágio final com Node 22.23.5, FFmpeg 6.1.1-3ubuntu5 e Chromium 156.0.8078.4. Quatro de 183 quadros de vídeo divergiram (74, 77, 78 e 79; PSNR entre 104,03 e 107,04 dB); os intermediários e os streams de áudio permaneceram idênticos. A repetição do job passou, mas a causa raiz não foi determinada. Os registros de incidente continuam em [`MISSION_23_M6_REPORT.md`](reports/MISSION_23_M6_REPORT.md), [`MISSION_23_M6_FINAL_RELEASE_GATE.md`](reports/MISSION_23_M6_FINAL_RELEASE_GATE.md) e no JSON histórico vinculado por esses relatórios.

Em 26/11/2026, o replay focado dos intermediários preservados foi executado duas vezes neste host com Node 24.16.0 e FFmpeg 8.0.1-3ubuntu2. As duas composições foram idênticas em vídeo decodificado/pacotes, áudio decodificado/pacotes e contêiner; `--expect-difference` classificou a ausência de reprodução como `INCONCLUSIVE`. Este host não reproduz o ambiente Node 22/FFmpeg 6/Chromium 156 do incidente. O relatório completo foi preservado em [`final-stage-replay-2026-11-26.json`](reports/assets/mission-24/final-stage-replay-2026-11-26.json). Isso não resolve nem reduz a classificação do incidente histórico.

Outra diferença real foi observada no run M24 [45884408723](https://github.com/mateusarcedev/motion-studio/actions/runs/45884408723), no teste CLI × MCP, com Node 22.23.5 e FFmpeg 6.1.1-3ubuntu5. A comparação final confirmou diferença em vídeo decodificado, pacotes de vídeo e hash do contêiner; os hashes de áudio decodificado/pacotes, WAV de voz, preview e legendas foram iguais. Este segundo resultado não estabelece que seja a mesma causa do run M23. Naquele commit, o job não guardava artefatos do teste de paridade; por isso não há MP4s, índices de frames ou intermediários para replay e a versão do Chromium não ficou registrada no log. A evidência disponível foi arquivada em [`ci-run-45884408723-node22-parity.json`](reports/assets/mission-24/ci-run-45884408723-node22-parity.json). Para falhas futuras, o teste preserva os workdirs por `keepWork` e o workflow anexa `tests/tmp/mcp-parity` por 30 dias. A ausência dessa evidência no run já concluído e a causa ainda desconhecida continuam registradas.

## Limite

Não há modo `--strict-determinism` nem promessa de identidade binária entre máquinas. Para validação entre hosts, compare visualmente os quadros e o áudio.

## Reprodução em M25 — 28/11/2026

O run [46168046569](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569), no job Node 22, voltou a registrar diferença CLI × MCP com Node 22.23.5, FFmpeg 6.1.1-3ubuntu5 e concorrência de teste 1. Os hashes da entrada, timeline, WAV de voz, preview, legendas ASS e dos três segmentos foram iguais; os arquivos de concatenação diferiam somente pelos caminhos dos workspaces. Os argumentos FFmpeg do estágio final eram iguais após normalizar os paths. A comparação confirmou diferença em vídeo decodificado, pacotes de vídeo e contêiner, mas áudio decodificado e pacotes idênticos. A decodificação local dos dois MP4s encontrou cinco frames diferentes (índices 74–78 de 183). A versão do Chromium não foi capturada.

Os artefatos completos e logs estão ligados no run do CI e preservados no registro [M25](../projects/mission-25/evidence/m25-20261128-07-node22-ci-parity/README.md). O replay focado dos intermediários CLI e MCP, duas execuções cada no host Node 24.16.0 / FFmpeg 8.0.1, produziu saídas idênticas; como a diferença esperada não reapareceu, ambos os replays retornaram INCONCLUSIVE. Esse ambiente não reproduz a falha Node 22/FFmpeg 6. A causa raiz continua desconhecida; a ocorrência permanece aberta, sem relaxar os critérios ou usar retries para mascará-la.

No run [46169762678](https://github.com/mateusarcedev/motion-studio/actions/runs/46169762678), o gate de determinismo da mesma máquina também falhou em Node 22.23.5 / FFmpeg 6.1.1-3ubuntu5 / Chromium 156.0.8078.4, com concorrência 1. Os workspaces eram únicos. Segmentos, overlay, legendas e voz foram idênticos; quatro dos 183 quadros finais (74, 77, 78 e 79) divergiram, bem como os pacotes de vídeo e o contêiner. Os streams de áudio permaneceram iguais. O replay focado de cada conjunto de intermediários `a` e `b`, duas vezes cada em Node 24.16.0 / FFmpeg 8.0.1, produziu quatro saídas idênticas entre si, então ambos foram classificados INCONCLUSIVE para a divergência do CI. Esta falha do gate same-machine é distinta da divergência CLI × MCP; nenhuma causa comum foi estabelecida. O relatório compacto e hashes estão em [`m25-20261128-07-determinism-ci-46169762678.json`](../projects/mission-25/evidence/m25-20261128-07-determinism-ci-46169762678.json); os intermediários completos do CI permanecem no artefato vinculado ao run e na cópia local ignorada em `projects/mission-25/out/`.

O run seguinte [46182585210](https://github.com/mateusarcedev/motion-studio/actions/runs/46182585210) passou nos jobs Node 20/22/24, Python, Skills/catálogo e determinismo. Como os runs 46168046569 e 46169762678 registraram divergências reais e nenhuma correção de renderização foi feita entre essas execuções, o resultado verde é apenas uma execução aprovada; não fecha os incidentes nem identifica a causa. O gate permanece instrumentado e a classificação continua aberta.

O run posterior [46183515296](https://github.com/mateusarcedev/motion-studio/actions/runs/46183515296) voltou a falhar no teste CLI × MCP, agora em Node 20.20.2/FFmpeg 6.1.1-3ubuntu5, Ubuntu 24.04, AMD EPYC 9V74, 4 CPUs e concorrência 1. Chromium não foi registrado no artefato desse teste. Entrada, timeline, WAV, preview, legendas e segmentos são iguais; somente paths de workspace variam em `segments.txt`; os argumentos finais FFmpeg coincidem depois da normalização de paths. Vídeo decodificado/pacotes e contêiner diferem, enquanto áudio decodificado/pacotes permanecem iguais.

Os hashes de MP4 deste run são iguais aos dois arquivos do run 46168046569, porém atribuídos ao lado contrário: em Node 22 CLI produziu `280f33…` e MCP `97b607…`; em Node 20 CLI produziu `97b607…` e MCP `280f33…`. Os cinco frames já identificados no par exato são 74–78. O relatório de evidência está em [`m25-20261128-07-node20-parity-ci-46183515296.json`](../projects/mission-25/evidence/m25-20261128-07-node20-parity-ci-46183515296.json). Um replay focado de CLI e MCP, duas saídas novas por lado em Node 24.16/FFmpeg 8.0.1, produziu o mesmo SHA `67e573…` nas quatro saídas e hashes estáveis por stream; ambos os relatórios foram INCONCLUSIVE porque a falha CI não se reproduziu. Nenhuma causa foi identificada e a divergência CLI × MCP permanece aberta.

O run [46184829582](https://github.com/mateusarcedev/motion-studio/actions/runs/46184829582) reproduziu a falha em Node 22.23.5/FFmpeg 6.1.1-3ubuntu5, agora em um host Intel Xeon 6975P-C com 4 CPUs visíveis e concorrência 1. O ambiente do teste não registrou Chromium. Entrada, timelines, WAV, preview, legendas e segmentos seguem iguais; vídeo decodificado/pacotes e contêiner diferem; áudio é igual. O par de MP4s e a atribuição (CLI `280f…`, MCP `97b…`) coincidem com o primeiro run Node 22; o run Node 20 intermediário havia invertido os mesmos arquivos entre clientes. Os replays focados CLI/MCP, duas saídas cada em Node 24.16/FFmpeg 8.0.1, foram INCONCLUSIVE, com quatro hashes finais iguais entre si e inputs inalterados. O artefato e os hashes deste run estão em [`m25-20261128-07-node22-parity-ci-46184829582.json`](../projects/mission-25/evidence/m25-20261128-07-node22-parity-ci-46184829582.json). A ocorrência continua aberta; não foi identificada causa.

O run subsequente [46185886017](https://github.com/mateusarcedev/motion-studio/actions/runs/46185886017) passou nos jobs Node 20/22/24, Python, Skills/catálogo e determinismo. Não houve alteração no motor de renderização entre o run com falha CLI × MCP e esse PASS. O resultado confirma somente que a divergência não ocorreu nessa execução; não revoga os artefatos de falha, não estabelece a causa e não fecha a ocorrência.
