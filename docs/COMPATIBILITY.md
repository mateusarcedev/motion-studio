# Compatibilidade — matriz única

Fonte única desde a Missão 21.1. Só conta o que foi executado; descoberta de Skills não implica execução.
O histórico de instalação e descoberta continua em `AGENT_COMPATIBILITY.md`.

## Verificação dos pacotes beta (2026-11-28)

| Cliente/superfície | Estado | Evidência e limites |
|---|---|---|
| Codex CLI 0.172.0 + tarballs `1.0.0-beta.1` | **Geração verificada via MCP stdio** | Instalação isolada dos quatro tarballs, `motion init --agents=codex`, 17 Skills verificadas e produção por pedido em linguagem natural. A sessão descobriu 30 ferramentas; `render_frames` criou 450 PNGs 540×960 e `render_video` criou MP4 novo de 765.082 bytes, SHA-256 `2de82b4c4560eb7d01fab06693154e83446740581c00c87dab58cf25cc9de02c`. QA independente `motion qa media`: 15/15 PASS; `motion qa frames`: 3 PASS, 3 WARN (heurísticas de repetição visual). O agente primeiro selecionou `motion_qa_reel`, que falhou porque exige 1080×1920 e −14 LUFS; esse perfil não foi usado como gate para este render de validação. O MCP foi passado por configuração efêmera do comando, sem modificar configuração pessoal; `motion init` não configura MCP automaticamente. Um render via shell dentro do sandbox restrito do Codex encerrou com Node código 13 antes de produzir frames; a execução por Motion MCP stdio funcionou. |
| CLI instalado fora do sandbox do agente | **Render de composição verificado** | `render_frames` produziu seis frames amostrados da composição real em 540×960, sem erros de página nem warnings de recursos. Não substitui o fluxo completo do agente. |

## M6 — estado atual da homologação (2026-11-26; Doop concluído no escopo autorizado, OpenDesign parcial)

| Cliente ou superfície | Estado | Evidência e limites |
|---|---|---|
| Claude Code 2.1.332 | **Homologado — smoke MCP** | Config temporária isolada, inicialização, descoberta de 30 ferramentas, `render_static` real, erro de traversal, PNG com SHA-256 validado e encerramento `0`. A chamada validou uma ferramenta representativa, não todos os 30 handlers. |
| Codex CLI 0.172.0 | **Homologado — smoke MCP** | Workspace temporário e `--approve-for-me`; descoberta, render instalado, arquivo íntegro, rejeição de traversal e encerramento `0`. A política padrão `never` impediu a primeira chamada; a configuração pessoal não foi alterada. |
| Google Antigravity CLI (`agy`) 1.5.16 | **Homologado — smoke MCP** | `.agents/mcp_config.json` temporário; chamada real, artefato com o mesmo SHA-256, traversal rejeitado e encerramento `0`. `agy mcp list` exibe só servidores globais, apesar de a execução do workspace descobrir o MCP. |
| OpenCode 2.2.5 | **Parcialmente homologado** | Conexão, descoberta, render e erro de traversal passaram. No piloto OpenDesign, a config MCP no projeto também conectou e um agente OpenCode produziu um PNG via Motion MCP. O serviço `opencode serve --service` preexistente impediu provar encerramento isolado no smoke inicial. |
| Gemini CLI | **Indisponível** | Executável não instalado no ambiente; sem alteração ou instalação de configuração pessoal. |
| Cliente MCP oficial JS, subprocesso stdio | **Homologado como cliente de referência** | Handshake, descoberta/schema das 30 ferramentas, chamadas reais de render/QA/SVG/Bridge, erros, cancelamento, integridade, isolamento e encerramento em `tests/mcp_server.test.mjs`. Este estado não substitui homologação completa por cliente. |
| Doop MCP oficial | **Homologado no escopo do laboratório** | Em `Gz620okdHY`, 35/35 operações foram concluídas: 5 uploads PNG, 15 novos frames e 15 screenshots/readbacks. O canvas ficou com 21 frames; os seis originais mantiveram seus hashes. Plano, fontes, assets públicos, hashes, readbacks, correções e screenshots constam no ledger da execução. Fidelidade visual foi revisada visualmente; não há SSIM nem comprovação de playback/editabilidade de vídeo. |
| OpenDesign 0.27.2 | **Parcial — CLI subjacente; painel/MCP próprio não homologados** | Projeto local isolado; 16 Skills instaladas e nove lidas pelo OpenCode CLI. MCP Motion gerou smoke PNG e 9 renders; SVG e 5/5 viewports passaram. `od mcp` documenta proxy stdio para daemon local, mas daemon Windows não ficou acessível pelo WSL (`UtilAcceptVsock: accept4 failed 110`), o painel observado não injetou MCP e terminou em `process_exit` 3221225786. Produção de vídeo do agente atingiu HTTP 429. Sem importação nativa comprovada. |

Os smoke tests dos quatro clientes usaram uma página local sintética em `/tmp/m6-client-smoke`. Os quatro PNGs têm `9.374` bytes e SHA-256 `4f0b481e6f7a6d65a8e0686fb466377af6d249d84f53876efc5d6aec9e45a350`. Cada cliente verificou descoberta, chamada real, parâmetro inseguro, resposta de erro, retorno do artefato e isolamento do workspace. O diagnóstico OpenDesign está em [`integrations/OPENDESIGN.md`](integrations/OPENDESIGN.md). Gemini CLI segue indisponível. No CI final, os testes Node 20/22/24 passaram; a primeira tentativa de determinismo no Node 22.23.5/FFmpeg 6.1.1 divergiu em quatro frames do vídeo final, com segmentos e áudio idênticos, e o retry passou. O incidente Node 22/24 continua aberto sem causa raiz; evidência por stream em [`projects/m6-herbario-de-nevoa/evidence/node24-determinism/ci-run-45877470125-node22-report.json`](../projects/m6-herbario-de-nevoa/evidence/node24-determinism/ci-run-45877470125-node22-report.json).

O relatório persistente, os logs, a matriz npm e os caminhos de evidência estão em [`reports/MISSION_23_M6_REPORT.md`](reports/MISSION_23_M6_REPORT.md).

## Fluxo `analyze → plan → preview → render → qa reel` (fixture sintética, 2026-11-23)

| Cliente | Versão | CLI | MCP `motion mcp` (stdio) | Evidência |
|---|---|---|---|---|
| Claude Code | 2.1.330 | funcionou | funcionou | CLI pela sessão da missão; MCP por `claude -p --strict-mcp-config`: 5 etapas, QA WARN (43 PASS, 1 WARN, 0 FAIL, 3 NOT_TESTED), 22 turnos, US$ 0,49 |
| Codex CLI | 0.171.0 | funcionou* | funcionou | 1 execução, sandbox `workspace-write`; MCP: QA WARN (43 PASS, 1 WARN, 0 FAIL, 3 NOT_TESTED). Consumo: 936.317 tokens de entrada (889.856 em cache), 3.530 de saída |
| OpenCode | 2.2.5 | funcionou | funcionou | 1 execução; mesmo QA. Consumo informado: 40.070 de entrada, 1.673 de saída, custo 0. MCP declarado com `opencode mcp add` (o formato v2 usa `mcp.servers`; o formato antigo `mcp.motion` não é lido) |
| Antigravity (`agy`) | 1.5.14 | funcionou | funcionou | 1 execução, 362 s; mesmo QA. Consumo: 83.327 de entrada, 14.535 de saída, 749.375 de cache. Só leu o MCP da configuração global (`agy mcp add`), não de `.agents/mcp_config.json`; a configuração foi restaurada |
| Gemini CLI | — | não testado | não testado | não instalado |
| Harness dos testes | Node 24.16 | funcionou | funcionou | `tests/mcp_parity.test.mjs`: mesma timeline, quadros e veredito nos dois caminhos |

\* O Codex relatou não ter capturado a saída do comando ("no output or completion status captured"), mas os
arquivos provam que o fluxo terminou: `qa.json` com WARN (43 PASS, 1 WARN, 0 FAIL, 3 NOT_TESTED).

As execuções de Codex, OpenCode e Antigravity foram autorizadas pelo dono: uma por cliente, só fixture sintética.

## Só funciona com servidor local

- `motion mcp` fala **stdio** com um processo na mesma máquina. Clientes web (claude.ai, ChatGPT e
  similares) **não alcançam** esse servidor, nem os arquivos e o FFmpeg locais. Sem suporte.
- Transcrição usa o ambiente local do faster-whisper; cards exigem Chromium local.

## Motion MCP v2 local (Missão 23 M4, 2026-11-25)

- A superfície v2 segue exclusivamente MCP `stdio`, sem HTTP, OAuth, túnel ou servidor remoto. O cliente deve iniciar o processo na mesma máquina em que estão o workspace, Node, Chromium/Playwright e FFmpeg.
- `tests/mcp_server.test.mjs` usa o cliente MCP oficial JS em subprocesso real para handshake, descoberta, preservação das 11 ferramentas anteriores, render CLI×MCP com hash de PNG idêntico, isolamento de workspace, bloqueio de symlink, schemas, limite concorrente de saída, artefatos, QA, SVG e planejamento Bridge sem chamada remota.
- A cobertura de protocolo da M4 foi ampliada pelos smoke tests M6 acima. Na data original da M4 não houve leitura/escrita de canvas real; a homologação Doop posterior está registrada na seção atual da M6.
- Instalação pelo código-fonte e configurações: [`docs/MCP.md`](MCP.md).

## Skills de integração Design ↔ Motion ↔ Doop (Missão 23 M5, 2026-11-25)

- O catálogo local conta com 57 Skills e o manifesto público preparado para distribuição contém 17; a nova superfície inclui `design-to-motion`, `motion-to-design` e `doop-bridge`, com perfis seletivos `design-to-motion`, `motion-to-design`, `doop-bridge` e `integration`.
- As Skills seguem o formato Agent Skills e são espelhadas no diretório local `.agents/skills`. Isso valida instalação/manifesto e conteúdo; não declara homologação individual em Claude Code, Codex, Gemini CLI, Antigravity ou OpenCode.
- Os testes usam a lista de nomes verificados em 2026-11-24 como fixture e simulam Doop conectado/desconectado. Não conectam nem alteram canvases reais. Doop continua opcional; a ausência do MCP não bloqueia render, QA, SVG ou normalização locais.
- A versão npm não foi publicada nesta missão. O checkout contém o catálogo M5 atualizado; o uso pelo CLI está descrito em [`docs/INSTALLATION.md`](INSTALLATION.md).

## Modo repo-local (sem instalar Skills)

```bash
git clone --depth 1 <repo> motion-studio && cd motion-studio
npm ci && npx playwright-core install --with-deps chromium   # FFmpeg com libass no PATH
node packages/motion-cli/bin/motion.mjs doctor
node packages/motion-cli/bin/motion.mjs edit analyze video.mp4 --output=a.json
```

O CLI, o render e o QA não leem `.claude/` nem `.agents/`. Em outro projeto, `motion init --no-skills`
(só CLI e configuração) ou `motion init --skills-dir=<pasta do projeto>` (Skills ali, sem tocar em pastas de
agente). A escolha fica em `.motion/install.json` e vale nas próximas execuções; para voltar ao padrão,
`--skills-dir=.agents/skills`. Para um cliente MCP, aponte `node <clone>/packages/motion-cli/bin/motion.mjs mcp`.

## CI

`.github/workflows/ci.yml`: suíte em Node 20/22/24, testes Python, catálogo de Skills e determinismo.
Com `act` 0.2.98 (SHA-256 `d3344bd0…`, imagem `catthehacker/ubuntu:act-24.04`, FFmpeg 6.1.1):

```bash
act workflow_dispatch -j determinism -P ubuntu-24.04=catthehacker/ubuntu:act-24.04
act workflow_dispatch -j test --matrix node:22 -P ubuntu-24.04=catthehacker/ubuntu:act-24.04
```

Os testes de transcrição real são pulados e listados (o CI não baixa modelo). Resultado em 2026-11-23, commit
`e91e30a` (Missão 22), clone limpo: Node 20, 22 e 24 com 299 aprovados, 0 falhos e 2 pulados; 25 testes Python;
catálogo com 14 Skills; determinismo PASS. GitHub Actions: PASS em `7a7947b` (Missões 21 e 21.1;
[execução](https://github.com/mateusarcedev/motion-studio/actions/runs/45273665669)).

A pendência antiga de CI da `fix/reel-determinism` está encerrada: a correção foi integrada à `main` no PR #1. A branch não permanece ativa; o histórico continua nos commits e nos resultados de CI registrados acima.

## Bridge Design ↔ Motion (Missões M1–M3, 2026-11-24)

- **Escopo verificado localmente (Linux x64 / Node 24.16.0 / Chromium Playwright / FFmpeg / Python 3.14.5t em `.venv`; matriz Node 20/22/24 validada pelo workflow `.github/workflows/ci.yml` — Node 22 não está instalado localmente neste host):**
  - `Asset Hydrator` (`packages/motion-core/bridge/assets.mjs`): download por streaming com pinagem DNS em tempo de socket (defesa contra SSRF e DNS rebinding A+AAAA), bloqueio padrão de loopback/IPs privados/notações alternativas IPv4 e IPv6, validação manual de redirecionamentos sem vazamento de `Authorization`/`Cookie`, TLS estrito, proteção contra bomba de descompressão/respostas truncadas, checagem de assinatura binária + MIME, sanitização SVGO e emissão de `AssetProvenanceManifest@1` + `assets.manifest.json`.
  - Sanitização estruturada (`packages/motion-core/bridge/security.mjs` + `svg/svg-tools.mjs`): tokenizador HTML + decodificação de entidades + AST CSS (`css-tree`) + `svgo`.
  - Normalizador (`packages/motion-core/bridge/normalize.mjs`) & `Prototype-to-Storyboard` (`packages/motion-core/bridge/prototype-to-storyboard.mjs`): conversão determinística para `frame.js`, `svg-motion.js`, `carousel`, `story` e `web-director`, além de geração de `STORYBOARD.md` sem inventar interações.
  - Exportador Seguro Motion-to-Design (`packages/motion-core/bridge/export-to-editor.mjs`, contratos `ExportPlan@1`, `ExportOperation@1`, `ExportResult@1`, `ExportCompatibilityReport@1` e `DoopAdapter` M3 em `packages/motion-core/bridge/adapters/doop.mjs`): pipeline de 5 estágios (`Inspect → Plan → Validate → Execute → Verify`), `dry-run` obrigatório sem escritas, proteção estrita de `ready_for_dev` e conflito de revisão pré-escrita (`BRIDGE_EXPORT_CONFLICT` por releitura — o Doop MCP não fornece CAS atômico), remoção de `:root` e zero `base64` em frames, promoção de SVG `> 20 KB` para `upload_asset`, strip de metadados PNG/JPEG/WebP, bloqueio de arquivos confidenciais/licenças restritivas, autorização explícita antes de upload para URL pública permanente, limite conservador de imagem de `5.000.000` bytes, deduplicação SHA-256, teto de `15/min` e um upload por vez compartilhados entre execuções no mesmo transporte MCP, retomada idempotente e marcação não-reexecutável de timeouts `ambiguous`. Validado offline contra servidor mock stateful do protocolo Doop MCP (nenhum canvas real modificado) com round-trip `Doop → Motion → Doop → Motion` em 6 fixtures representativas + asset hidratado; SSIM por fixture: `0.907`, `1.000`, `1.000`, `0.990`, `1.000`, `1.000`.
  - Renderização offline (`--offline` em `render_static.mjs` e `render_frames.mjs`): `serviceWorkers: "block"` + interceptação `context.route("**/*")` abortando qualquer requisição externa fora da origem local do estúdio; determinismo verificado via `verifyDeterminism` em duas sessões Chromium independentes no mesmo ambiente (não afirma identidade binária entre sistemas operacionais ou builds distintos de Chromium/fontes).
  - Suíte Python (`npm run test:py`): testes aprovados com `.venv` isolado (`numpy 2.5.5`, `scipy 1.18.1`, `pillow 13.0.0`); CI permanece fixado em Python `3.12`.
  - Gates locais em 2026-11-24 (Node 24.16.0): `npm run test:ci` — 343 aprovados, 0 falhos, 0 pulados; `npm run test:determinism` — PASS, todos os hashes idênticos; `npm run test:py` — 25 aprovados; `npm run skills:verify` — 14 Skills verificadas; `motion doctor --json` — dependências obrigatórias PASS; `npm pack --dry-run` — PASS. A pasta pessoal `Skills para adicionar e apagar/` foi excluída do pacote via `.gitignore` e conferida com zero arquivos empacotados. O pacote raiz tem 466 MB compactados por conteúdo pré-existente do monorepo. Node 22 não está instalado neste host; o CI pós-push validará a matriz Node 20/22/24.
