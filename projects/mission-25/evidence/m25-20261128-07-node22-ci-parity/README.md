# Reprodução CLI × MCP no CI — Node 22

**Estado:** diferença confirmada no run [46168046569](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569), job Node 22. A causa raiz continua não identificada.

## Ambiente e resultado

- Node 22.23.5, V8 12.4.254.21-node.57, Ubuntu 24.04, AMD EPYC 9V74, 4 vCPUs, concorrência de teste 1.
- FFmpeg 6.1.1-3ubuntu5. A versão do Chromium não foi registrada pelo teste de paridade.
- O teste falhou em tests/mcp_parity.test.mjs:126; o comparador registrou diferença no vídeo decodificado, pacotes de vídeo e contêiner. Streams decodificado e de pacotes do áudio ficaram idênticos.
- A entrada, timeline, voz WAV, preview, legendas e os três segmentos tinham os mesmos hashes nos lados CLI e MCP. Os arquivos segments.txt só diferiam pelos caminhos dos workspaces.
- Com FFmpeg 8, os MP4s do CI decodificam em 183 frames; os frames 74–78 (índices a partir de zero) diferem. Isso localiza as diferenças no produto final, sem identificar sua causa.
- As duas linhas de comando finais do FFmpeg têm argumentos iguais após normalizar diretórios e nomes temporários: H.264, preset medium, CRF 18, GOP 60, yuv420p e quatro threads.

## Replay focado

Os intermediários CLI e MCP foram reexecutados separadamente duas vezes pelo mecanismo test:determinism:replay, sem Chromium, neste host Node 24.16.0 / FFmpeg 8.0.1. As quatro saídas tiveram SHA-256 igual: 67e573796ed246a09c8ed7526cdf6a9d0ad7e9f72f7c3957411c6539660bb3d4. Vídeo decodificado, pacotes, áudio e contêiner foram idênticos dentro dos dois replays e entre os dois lados. Como o replay foi solicitado com --expect-difference, ambos foram corretamente classificados como INCONCLUSIVE. Esse host não reproduz Node 22/FFmpeg 6; o resultado não resolve o incidente.

- [Relatório e hashes do replay CLI](../m25-20261128-07-node22-ci-replay-cli-node24-report.json)
- [Comandos FFmpeg do replay CLI](../m25-20261128-07-node22-ci-replay-cli-node24-ffmpeg-commands-evidence.json)
- [Relatório e hashes do replay MCP](../m25-20261128-07-node22-ci-replay-mcp-node24-report.json)
- [Comandos FFmpeg do replay MCP](../m25-20261128-07-node22-ci-replay-mcp-node24-ffmpeg-commands-evidence.json)
- Os MP4s completos de replay, comandos e diretórios de trabalho estão preservados localmente em projects/mission-25/out/m25-20261128-07-node22-ci-replay-cli-node24/ e ...-replay-mcp-node24/ (ignorados pelo Git).

## Artefatos preservados

- Artefato completo de falha: mcp-parity-node22, ID 15272686318, 70.458.223 bytes, retenção até 2026-12-28. Link: [run e artefatos do GitHub Actions](https://github.com/mateusarcedev/motion-studio/actions/runs/46168046569).
- Diagnósticos compactos: mcp-parity-node22-diagnostics, ID 15271804903, 10.901 bytes.
- Cópia integral descompactada do primeiro artefato, incluindo MP4s, segmentos, WAV, configuração, parâmetros e logs, preservada localmente em projects/mission-25/out/m25-20261128-07-node22-ci-artifact/ (70 MB, ignorada pelo Git).
- Este diretório versiona environment.json, parity-report.json e a captura FFmpeg em base64, com o SHA-256 dos bytes originais. Os hashes estão em sha256sums.txt.

Os testes foram preservados sem retries para mascarar o resultado, sem mudança nos limites de paridade e sem alteração nos parâmetros do render. Nenhuma correção foi aplicada porque as evidências ainda não demonstram uma causa raiz.
