# Relatório do release gate — 1.0.0-beta.1

Gerado por `scripts/release-gate.mjs` em 2026-11-28T23:08:09.340Z (Node v24.16.0, linux 6.6.114.1-microsoft-standard-WSL2).
**Nada foi publicado.** Veredito: **BLOCKED**

| # | Verificação | Estado | Detalhes |
|---|---|---|---|
| R1 | Versionamento e dependências internas exatas | PASS | 4 pacotes em 1.0.0-beta.1, deps internas exatas, tag de distribuição verificada no manifesto: |
| R4 | Geração de tarballs + SHA-256 | PASS | technomanceer-motion-cli-1.0.0-beta.1.tgz (61 kB), technomanceer-motion-core-1.0.0-beta.1.tgz (767 kB), technomanceer-motion-studio-1.0.0-beta.1.tgz (5 kB), technomanceer-motion-studio-skills-1.0.0-beta.1.tgz (13736 kB) |
| R2 | Suíte de testes completa | PASS | tests 384, pass 384, fail 0, skipped 0 |
| R3 | Skills públicas: manifesto, licenças e hashes | PASS | Verified 17 public Skills, 4 local lock records, source records, licenses, and content hashes. |
| R5 | Conteúdo dos tarballs (sem lixo, bins, assets e licenças presentes) | PASS | motion-cli: 26 arquivos · motion-core: 106 arquivos · motion-studio: 4 arquivos · motion-studio-skills: 194 arquivos |
| R6 | Instalação em diretório limpo a partir dos tarballs | PASS | dependências: @technomanceer/motion-cli, @technomanceer/motion-core, @technomanceer/motion-studio, @technomanceer/motion-studio-skills |
| R7 | CLI instalada: versão e binário | PASS | motion v1.0.0-beta.1 |
| R8 | motion doctor (Chromium pinado + smoke test) | PASS | · **Chromium (Playwright)** · Sim · ✅ PASS · Chromium 159.0.8154.6 (Playwright 1.65.1, revisão 1255) · Chromium 159.0.8154.6 (revisão 1255) inicia e renderiza corretamente. · Executável: /home/mateusa |
| R9 | Resolução automática de assets (5 tipos) no consumidor | PASS | icon, logo, character, animated-icon, lottie |
| R10 | SVG: gerar, validar, rasterizar; malformado reprovado | PASS | component 0, validate 0, rasterize 0, malformado exit 4 |
| R11 | Render real: PNG estático + 30 frames (svg-motion + Lottie via import map) | PASS | static exit 0, frames exit 0, quadros 30 |
| R12 | Vídeo MP4 com áudio + QA de mídia (codec/fps/duração/áudio/sync) | PASS | render 0, veredito WARN, falhas: nenhuma; avisos: audio.loudness (-32.3 LUFS) |
| R13 | QA de quadros (animação presente, sem vazios) | PASS | veredito WARN; avisos: blank (1/30 quase uniformes (ex.: 0000.png)), repetition (97% dos quadros têm um gêmeo visual não adjacente; 15/15 pares adjacentes idênticos sem pausa marcada) |
| R14 | Erros estruturados (import quebrado → exit 4; sample-frames inválido → exit 2) | PASS | exit 4 / 2 |
| R15 | Compatibilidade com Node.js 20, 22 e 24 | NOT_TESTED | v24.16.0: PASS (152 testes, 0 falhas) · faltam Node 20, 22; engines >=20 |
| R16 | Autenticação npm (identidade omitida) | BLOCKED | npm login necessário antes da publicação |
| R17 | Versão ainda não publicada no registro | PASS | @technomanceer/motion-core@1.0.0-beta.1 livre · @technomanceer/motion-studio-skills@1.0.0-beta.1 livre · @technomanceer/motion-cli@1.0.0-beta.1 livre · @technomanceer/motion-studio@1.0.0-beta.1 livre |

## Interpretação do gate

- Os bloqueios registrados são preparatórios: não há autenticação npm neste ambiente e o host local possui apenas Node 24.16.0. `npm login` não foi executado; é necessário somente quando o mantenedor autorizar publicação. A validação Node 20/22 será feita pelo CI remoto após o push.
- R1–R14 e R17 passaram. R12 e R13 emitiram avisos heurísticos, sem falhas obrigatórias; os avisos descrevem o tom baixo do áudio sintético de teste e a repetição dos quadros da composição de gate.
- Nenhuma versão foi publicada, tag npm foi criada ou alterada, e `latest` permaneceu em `1.1.1`.

## Integridade dos tarballs candidatos

O arquivo local `dist/packages/SHA256SUMS-1.0.0-beta.1.txt` contém:

```text
fe983c07a2fc1ac458380b33e32f5cc86f76d6b965ff7c6f673baa4743fa6eaf  technomanceer-motion-cli-1.0.0-beta.1.tgz
5f4fede0f05241aaef02bec7dd5a44226bd0a42eeeba45bc0a13f3e21de53b63  technomanceer-motion-core-1.0.0-beta.1.tgz
380d8c293a387ae428431a20eba18dd2ad965597ba6a2592cc257a901db8906b  technomanceer-motion-studio-1.0.0-beta.1.tgz
548f166fe1e781ac4eb9fdd6b83f5940a2eac8019cbb52303f295b59b0e4b5c3  technomanceer-motion-studio-skills-1.0.0-beta.1.tgz
```

Os tarballs permanecem em `dist/packages/` no checkout local e não foram publicados. O gate usa o ambiente Node 24 para uma amostra de sete grupos (152 testes); os testes completos aprovados acima rodaram em Node 24.16.0.

## Teste prático Codex + instalação beta

Um diretório temporário limpo recebeu os quatro tarballs candidatos, executou `motion init --agents=codex` e verificou as 17 Skills instaladas. Codex CLI 0.172.0 leu `motion-director`, descobriu as ferramentas do Motion MCP 1.0.0-beta.1 por stdio e executou `render_frames` e `render_video`. A configuração MCP foi fornecida somente ao processo Codex de teste; arquivos pessoais de configuração não foram alterados.

- Entrada local: HTML fictício de 8.978 bytes (SHA-256 `e99852be6edc82715485732cdb3913c3f1ff3a61290822f37f4ce1845a578e8e`) e WAV estéreo PCM 48 kHz/15 s (SHA-256 `9b0252f889f1cd3e6d91fa583d12924c29d5c8f08cfdf88e9f2bc71c6a51257f`).
- Motion MCP produziu 450 PNGs a 540×960/30 fps e MP4 novo de 15 s. O QA CLI instalado marcou mídia **PASS (15/15)**; o QA de frames marcou **WARN (3 PASS, 3 WARN)** por uma imagem quase uniforme, variação tonal e repetição visual heurística.
- MP4 gerado: `/tmp/motion-studio-beta-codex-utgGuD/motion/projects/herbario-beta/out/herbario-beta-codex-mcp.mp4`, 765.082 bytes, SHA-256 `2de82b4c4560eb7d01fab06693154e83446740581c00c87dab58cf25cc9de02c`. O arquivo foi gerado localmente e não incluído nos pacotes nem na documentação pública; as demonstrações públicas reutilizam os vídeos versionados da M25.
- `motion_qa_reel` retornou `FAIL` por exigir preset de reel 1080×1920 e loudness de −14 LUFS; essa ferramenta não corresponde ao QA genérico do render de validação. O `motion qa media` adequado passou (540×960, 30 fps CFR, 450 frames, H.264/yuv420p, AAC estéreo 48 kHz, sincronismo e decodificação válidos; loudness −27,6 LUFS dentro do intervalo −30 a −9 do QA de mídia).
- Uma tentativa de render direto pelo shell dentro do sandbox restrito do Codex terminou em Node código 13 (`unsettled top-level await`); uma renderização amostrada da mesma composição pela CLI instalada fora desse sandbox passou. A geração completa pelo agente ocorreu pelo servidor MCP stdio local. Esta observação não altera os incidentes independentes de determinismo/paridade, que continuam abertos.

## Demonstrações existentes

- [Vídeo vertical de 15 s](../assets/demo/herbario-vertical-15s.mp4) — SHA-256 `130f8b9e704adf25d23c5b5ac8bb529dc6ea86766b173e140f62e5f4d86a3e29`.
- [Vídeo institucional de 30 s](../assets/demo/herbario-institutional-30s.mp4) — SHA-256 `fc1b1ffd22fb381d9a64ee3ab4873dc7258c3cf785fdf2af3c2dd7c917d49fd0`.

## CI remoto

O commit dos pacotes e da preparação (`b4f0e50aff99faa89c000b1fde0629e931e91dba`) passou no [GitHub Actions run 46200280653](https://github.com/mateusarcedev/motion-studio/actions/runs/46200280653): testes Node 20, 22 e 24, testes Python independentes, Skills/catálogo e determinismo concluíram com sucesso. O job de release manual foi ignorado, sem publicação.

A validação local de Node 20/22 não foi possível porque esses runtimes não estão instalados neste host; a matriz remota cobre ambos. O run verde não fecha os incidentes históricos de determinismo/paridade, que continuam abertos e instrumentados.

## Revalidação do instalador e distribuição — 2026-11-28

Esta execução foi feita após alterar a instalação padrão para `npx @technomanceer/motion-studio init`. Ela atualiza os estados do gate e os hashes dos tarballs abaixo; as evidências históricas acima foram preservadas.

- R1: **PASS** — os quatro pacotes usam a versão `1.0.0-beta.1`, dependências internas exatas e `publishConfig.tag: latest`.
- R2: **PASS** — suíte JavaScript completa, 384 aprovados, 0 falhas, 0 ignorados.
- R3–R14: **PASS** — Skills, conteúdo de pacotes, instalação limpa por tarballs, binários, doctor, assets, SVG, render estático e vídeo/áudio. QA de mídia/quadro emitiu os `WARN` heurísticos já descritos, sem falhas obrigatórias.
- R15: **NOT_TESTED localmente para Node 20/22**; Node 24.16.0 aprovou 152 testes do gate. A matriz remota após este commit ainda será necessária.
- R16: **PASS** — sessão npm autenticada; identidade omitida no relatório.
- R17: **PASS** — os quatro nomes/versões ainda estavam livres no registro nesta execução pré-publicação.
- Veredito do release gate: **NOT_TESTED** devido apenas à ausência local de Node 20/22. Nada foi publicado por esta execução.

Hashes SHA-256 dos tarballs auditados nesta revalidação:

```text
f1716628ff824e8c6e4f28db6a9837f76c9200fd6f403e5422ed23ed551f712d  technomanceer-motion-cli-1.0.0-beta.1.tgz
a1e098d1d38683d7f88a821dfc4407993379e7125fbda129f7f458474167a285  technomanceer-motion-core-1.0.0-beta.1.tgz
a85f2f9fea37c46444893852bf40584b2a81b9949a70f0098b55ca7c2b4e449f  technomanceer-motion-studio-1.0.0-beta.1.tgz
d4aa67f1335520ce18dcc7a8ad728c76c15308c12d26f413e3a0c47dcd3f410e  technomanceer-motion-studio-skills-1.0.0-beta.1.tgz
```

O novo fluxo cria um `package.json` mínimo apenas quando não existe e instala CLI/Core/Skills no projeto. O teste de instalação público em pasta vazia e em projeto existente será registrado após a publicação e validação direta pelo npm.

## Tentativa de publicação e estado público — 2026-11-29

- Os quatro tarballs tiveram seus SHA-256 conferidos antes do envio. A tentativa de publicar `motion-core` com `--tag latest` foi recusada pelo npm com `EOTP` antes da publicação; nenhum dos quatro pacotes foi publicado nesta tentativa.
- A sessão está autenticada, mas o npm exige OTP para escritas. O OTP não foi fornecido; a publicação foi interrompida sem tentar outro fluxo de autenticação.
- Consulta de leitura após a tentativa confirmou que todos os dist-tags públicos permaneceram inalterados: `latest: 1.1.1` nos quatro pacotes; `next: 1.0.0-rc.4` em Core, Skills e CLI.
- Portanto, a instalação pública direta de `1.0.0-beta.1` em pasta vazia e em projeto existente **não foi executada**. O comando oficial permanece `npx @technomanceer/motion-studio init`; até a publicação, ele resolve a versão `latest` já existente.
- O CI do commit `042e7cfc903f420fdbe1cb753d10b4b92d65ab4b` passou em Node 22 e 24, testes Python, Skills/catálogo e determinismo. Node 20 falhou no teste de paridade CLI × MCP já historicamente aberto: vídeo e áudio decodificados tiveram hashes iguais, mas o hash do contêiner divergiu. O critério exato foi preservado; esta ocorrência não foi investigada nem considerada resolvida.
