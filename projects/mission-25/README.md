# Missão 25 — validação integrada

Os cenários usam a identidade, os tokens, os SVGs e os frames de readback fictícios da campanha já aprovada em `projects/m6-herbario-de-nevoa/`. O script cria derivados com hashes em `out/` (ignorado pelo Git); as fontes M6 e os masters de 10 s permanecem intactos.

## Reproduzir A e B

Requer Node, Chromium do Playwright e FFmpeg instalados conforme `motion doctor`. Use um `M25_RUN_ID` novo: a preparação recusa sobrescrever uma execução existente.

```bash
M25_RUN_ID=m25-local-01 node projects/mission-25/prepare-scenarios.mjs

node packages/motion-cli/bin/motion.mjs render frames projects/mission-25/out/m25-local-01/source/vertical-story.html projects/mission-25/out/m25-local-01/a/frames --frames=450 --fps=30 --width=1080 --height=1920 --seed=23
node packages/motion-cli/bin/motion.mjs render video projects/mission-25/out/m25-local-01/a/frames projects/mission-25/out/m25-local-01/a/herbario-vertical-15s.mp4 --fps=30 --audio=projects/mission-25/out/m25-local-01/audio/herbario-original.wav --crf=18

node packages/motion-cli/bin/motion.mjs render frames projects/mission-25/out/m25-local-01/source/institutional-film.html projects/mission-25/out/m25-local-01/b/frames --frames=900 --fps=30 --width=1280 --height=720 --seed=23
node packages/motion-cli/bin/motion.mjs render video projects/mission-25/out/m25-local-01/b/frames projects/mission-25/out/m25-local-01/b/herbario-institutional-30s.mp4 --fps=30 --crf=18

node packages/motion-cli/bin/motion.mjs qa frames projects/mission-25/out/m25-local-01/a/frames --expected=450
node packages/motion-cli/bin/motion.mjs qa media projects/mission-25/out/m25-local-01/a/herbario-vertical-15s.mp4 --width=1080 --height=1920 --fps=30 --duration=15 --audio
node packages/motion-cli/bin/motion.mjs qa frames projects/mission-25/out/m25-local-01/b/frames --expected=900
node packages/motion-cli/bin/motion.mjs qa media projects/mission-25/out/m25-local-01/b/herbario-institutional-30s.mp4 --width=1280 --height=720 --fps=30 --duration=30

M25_RUN_ID=m25-local-01 node projects/mission-25/run-mcp-validation.mjs
```

Para inspecionar só quadros de cena e transição antes de renderizar todos os frames, use `render frames --sample-frames=88,90,93,96,99,101,102` em cada fonte, com o número total de frames, FPS e dimensões da composição.

## Evidências finais

A execução registrada foi `m25-20261128-07`: A tem 450 frames, 1080×1920, 30 fps, 15 s e áudio sintetizado offline; B tem 900 frames, 1280×720, 30 fps, 30 s e sem faixa de áudio por especificação. Os MP4s passaram todos os checks técnicos de mídia. As heurísticas de frames preservam um WARN de composição quase uniforme no frame 96 de A (beat gráfico da transição) e WARNs de repetição visual em ambos; nenhum limiar foi relaxado.

- [Manifesto de hashes, codecs, ambiente e paridade](evidence/m25-20261128-07-artifact-manifest.json)
- [Contato de frames extraído do MP4 vertical](evidence/m25-20261128-07-a-mp4-contact-sheet.png)
- [Contato de frames extraído do MP4 institucional](evidence/m25-20261128-07-b-mp4-contact-sheet.png)
- [QA de frames A](evidence/m25-20261128-07-a-frames-qa.md) · [QA de mídia A](evidence/m25-20261128-07-a-media-qa.md)
- [QA de frames B](evidence/m25-20261128-07-b-frames-qa.md) · [QA de mídia B](evidence/m25-20261128-07-b-media-qa.md)
- [Execução MCP, Design Bridge e CLI × MCP](evidence/m25-20261128-07-integrated.json)

Os MP4s e PNGs completos continuam no diretório local `out/m25-20261128-07/`, fora do Git; os hashes por arquivo dos 1.350 frames, masters, HTMLs e áudio estão versionados no manifesto. O cliente MCP é `@modelcontextprotocol/client`; as chamadas remotas do Doop nesta missão foram zero. O cenário Doop reutiliza o readback autorizado e as operações M6 já reportadas.

Leia [`docs/reports/M25_INTEGRATED_VALIDATION.md`](../../docs/reports/M25_INTEGRATED_VALIDATION.md) para a matriz de maturidade, limitações, resultados do CI e estado do incidente histórico de paridade.
