# Missão 25 — Validação integrada e maturidade funcional

**Base:** `fbae624806e1869ae3ec3de4acc84ea9f779c264` (`main`, limpa e sincronizada com `origin/main`)
**Estado final:** M25 parcialmente concluída; produções A/B e integração local demonstradas, com avisos de QA preservados e divergências CI em paridade CLI/MCP e determinismo same-machine, ainda sem causa raiz.
**Escopo:** validar capacidades existentes com produções e interfaces reais, sem reabrir a causa do incidente CLI × MCP.

## Mapa do produto auditado

| Camada | Ponto de entrada ou implementação observada | Situação funcional |
|---|---|---|
| Orientação criativa | `studio-director`, `motion-director` e Skills produtoras em `.agents/skills/`; regras comuns em `CLAUDE.md` e `pipeline.md` | Instruções para agente; não há provedor LLM ou planejador criativo embutido no Motion Core. |
| Catálogo e instalação de Skills | `packages/motion-skills`, `public-skills.json`, perfis `motion init`, `skills:verify` | Catálogo e instalação local/publicação verificáveis; execução de raciocínio é responsabilidade do cliente agente. |
| CLI | `packages/motion-cli/bin/motion.mjs` | Comandos observados para scaffolds, render estático/frames/vídeo/carrossel, QA, exportação, assets, SVG, componentes, transições e edição de reels. |
| MCP local | `packages/motion-cli/lib/mcp-tools.mjs` | Registro com 30 tools e schemas de entrada/saída; servidor local stdio com handlers que delegam aos motores. Doop permanece no servidor oficial separado. |
| Motion Core | `packages/motion-core/{renderers,quality,reel,bridge,svg,components,visual-assets}` | Motores reutilizados pela CLI e MCP; contratos e limites descritos nos documentos de arquitetura. |
| Creative Core | `creative-core/` | Ferramentas e renderers Python/standalone ainda utilizados por Skills, scripts e projetos existentes. Existe sobreposição histórica com os pacotes; não foi tratada como equivalência universal. |
| Projeto web/3D | `projects/carga-01`, aplicações web existentes e fontes 3D | Composições editáveis e masters anteriores; fidelidade e responsividade dependem de cada composição. |
| Integração Doop | Motion Design Bridge local + servidor MCP oficial Doop | Sem proxy. O Bridge valida/importa/normaliza e planeja; escrita no editor ocorre no Doop MCP e requer autorização específica. |

## Matriz de maturidade — baseline auditado

`VERIFIED` exige artefato ou chamada real já observada; `PARTIAL` indica caminho real com limitação explícita; `EXPERIMENTAL` indica dependência de ambiente opcional ou cobertura de amostra; `BLOCKED` requer capacidade externa não disponível; `NOT_IMPLEMENTED` não está implementada no produto auditado.

| Capacidade | Estado | Evidência verificável / limite |
|---|---|---|
| Planejamento criativo | PARTIAL | Regras e etapas no [`motion-director`](../../.agents/skills/motion-director/SKILL.md), [`CLAUDE.md`](../../CLAUDE.md) e [`pipeline.md`](../../pipeline.md); o agente compõe o plano, Motion não inclui LLM. |
| Descoberta e seleção de Skills | PARTIAL | Perfis e catálogo em [`packages/motion-skills`](../../packages/motion-skills/) e [`public-skills.json`](../../public-skills.json); descoberta depende do host/agente, não de inferência interna. |
| Geração de storyboard | VERIFIED | `bridge_prototype_storyboard` no M25 produziu seis cenas e preservou cinco navegações do protótipo readback; [`evidência integrada`](../../projects/mission-25/evidence/m25-20261128-07-integrated.json) e [storyboard gerado localmente](../../projects/mission-25/out/m25-20261128-07/bridge/STORYBOARD.md). |
| Composição de cenas | VERIFIED | Masters M25 A/B renderizados frame a frame; veja os [contatos do MP4 vertical](../../projects/mission-25/evidence/m25-20261128-07-a-mp4-contact-sheet.png), [institucional](../../projects/mission-25/evidence/m25-20261128-07-b-mp4-contact-sheet.png) e [manifesto de artefatos](../../projects/mission-25/evidence/m25-20261128-07-artifact-manifest.json). |
| Sistema de design e elementos gráficos | VERIFIED | 14 tokens locais foram importados pelo Bridge; SVGs autorais renderizados nas composições M25. Tokens globais Doop continuam indisponíveis. |
| Tipografia | VERIFIED | Tipografia serifada e rótulos renderizados e inspecionados nas saídas A/B; não dependeu de upload de fontes ao Doop. |
| Animações e transições | VERIFIED | SVG frame-driven, deriva 2D e handoff sequencial em A/B; mídia passou QA de congelamento. A revisão visual está nos contatos finais. |
| Timeline | PARTIAL | Os masters A/B usam cenas temporizadas por `totalFrames`; o editor de timeline e contratos têm evidência anterior em [`reel-ia-programacao`](../../projects/reel-ia-programacao/), mas M25 não exercitou edição multifaixa sincronizada. |
| Áudio | PARTIAL | A contém trilha harmônica sintetizada offline, sem samples ou serviços; QA passou sync/loudness/codec. Não foram validados múltiplas faixas nem TTS/licenciamento de providers. Evidência: [QA A](../../projects/mission-25/evidence/m25-20261128-07-a-media-qa.md). |
| Assets externos | PARTIAL | Picker, importador, manifestos e licenças existem; disponibilidade/licença depende do provider e não se presume para assets arbitrários. |
| Integração Doop | PARTIAL | M6 completou 35/35 operações autorizadas no canvas de laboratório e preservou os seis originais; M25 reimportou localmente 6/6 readbacks, validou DesignIR/tokens e gerou dry-run sem chamadas remotas. Tokens globais, componentes, expansão `<doop-use>`, fontes e CAS seguem indisponíveis. Veja [`M6`](../reports/MISSION_23_M6_REPORT.md) e [M25](../../projects/mission-25/evidence/m25-20261128-07-integrated.json). |
| Renderização de previews | VERIFIED | Amostras de cenas/transições e contatos extraídos dos MP4s finais estão versionados em `projects/mission-25/evidence/`; QA safe-zone MCP passou em cinco amostras. |
| Renderização final | VERIFIED | A: 1080×1920, 15 s, 450 frames; B: 1280×720, 30 s, 900 frames; H.264/yuv420p/CFR 30. QA de mídia passou integralmente; hashes no [manifesto](../../projects/mission-25/evidence/m25-20261128-07-artifact-manifest.json). |
| Exportações | PARTIAL | CLI produziu os MP4s locais. Motion-to-Design gerou e validou plano Doop `DRY_RUN` sem executar escrita nesta missão; vídeo permanece referencial no editor, não timeline editável. |
| CLI | VERIFIED | A/B foram produzidos por `packages/motion-cli/bin/motion.mjs`; `doctor --json` também passou na auditoria M25. |
| MCP | VERIFIED | Cliente oficial Node via stdio descobriu 30 ferramentas e schemas, executou Bridge/QA e renderizou a composição B; 900 PNGs e MP4 final tiveram hashes exatos iguais aos da CLI. |
| Controle de qualidade | PARTIAL | QA técnica de ambos os MP4s passou. QA heurístico de frames mantém WARN: um quadro de transição quase uniforme em A e avisos de repetição visual em A/B; revisões visuais foram preservadas sem relaxar os critérios. |
| Tratamento de erros | PARTIAL | Validação e erros estruturados estão cobertos nos testes/relatórios M6/MCP; M25 executou caminhos de sucesso, sem um novo ensaio adversarial de falha. |
| Diagnóstico e observabilidade | VERIFIED | `doctor`, saída QA, hashes por frame/stream, argumentos de paridade, medições de chamadas e replay focado permanecem disponíveis. M25 não reproduziu a divergência histórica. |

### Funcionalidades duplicadas ou desconectadas

- `creative-core/` e `packages/motion-core/` contêm componentes de render/exportação/QA em duas gerações. A CLI/MCP atuais delegam aos motores do Motion Core; projetos e Skills antigos ainda importam utilitários do Creative Core. Não se presume paridade total entre eles.
- Skills são playbooks e roteamento; não executam agentes nem adicionam um modelo ao produto.
- O MCP é uma interface do Core por stdio; ele não contém o servidor MCP Doop nem promete recursos ausentes do Doop.
- O projeto CARGA contém uma cópia aninhada de Skills/assets de exemplo e um manifesto legado com raiz absoluta antiga (`/home/mateusarcedev/projetos/motion/...`). A cópia não será usada como fonte de dependências nem como prova de distribuição.

## Plano de execução

1. Preservar os relatórios, hashes, CI e artefatos M23/M24 como baseline. Não re-renderizar a campanha Herbário anterior inteira, o laboratório Doop nem os pilotos OpenDesign.
2. Criar fixtures mínimas de validação sob `projects/mission-25/`, reaproveitando as duas composições aprovadas Herbário de Névoa: `story/story.html` em 9:16 e `video/promo.html` em 16:9. Ambas dividem os `totalFrames` em cinco cenas, permitindo novas versões de 15 s e 30 s sem editar os arquivos fonte ou refazer o master M6 de 10 s. **Concluído:** fontes/entradas foram derivadas e hasheadas; alterações de motion existem apenas nas cópias ignoradas em `out/m25-20261128-07/`.
3. Usar o pipeline Motion para renderizar frames, montar MP4 e gerar QA/contact sheets. Criar trilha original sintetizada localmente para a produção vertical; registrar sua proveniência e hash. Não reutilizar áudio de outro projeto nem baixar assets. **Concluído:** A e B renderizadas; áudio sintético offline; QA técnico de mídia PASS.
4. Reutilizar apenas evidências M6 e fixtures locais para Doop. Não chamar operações externas de escrita nem modificar canvases. **Concluído:** 6/6 importações, tokens locais e storyboard; plano de saída `DRY_RUN`, `remoteCalls=0`.
5. Renderizar a composição institucional equivalente pela CLI e pelo MCP stdio oficial, comparar parâmetros, frames e artefatos sem alterar os critérios de igualdade. **Concluído:** 900/900 frames idênticos, hash MP4 idêntico e fluxo de frames decodificados idêntico neste host Node 24; a divergência foi depois reproduzida no CI Node 22 e permanece aberta, sem causa raiz.
6. Inspecionar contact sheets e amostras de frames renderizados do MP4 final; executar QA programático para mídia, frames, áudio e integridade. Registrar falhas mesmo quando heurísticas passem. **Concluído:** os QA warnings de repetição/um frame de transição estão explicitamente preservados no relatório.
7. Executar testes proporcionais (`test:changed -- --explain`, direcionados e grupos mínimos afetados), documentar limitações e correções. A suíte abrangente será validada pelo CI remoto, sem release/publicação. **Concluído ao fechar a missão:** execução proporcional local e CI abrangente remoto; sem release/publicação.

## Cenários e evidências planejadas

| Cenário | Fonte existente | Verificação M25 |
|---|---|---|
| A — vídeo publicitário vertical | `projects/m6-herbario-de-nevoa/story/story.html`, storyboard e tokens originais | **Executado:** 9:16, 15 s, 30 fps, 450 frames, trilha sintetizada offline, H.264/AAC; mídia PASS, QA de frames WARN documentado. |
| B — motion institucional 16:9 | `projects/m6-herbario-de-nevoa/video/promo.html`, storyboard, tokens e direção de arte originais | **Executado:** 16:9, 30 s, 30 fps, 900 frames, cinco cenas e SVGs animados; mídia PASS, QA de frames WARN apenas por repetição heurística. |
| C — design/motion Doop | Readback, ledger, screenshots e Bridge local versionados em `projects/m6-herbario-de-nevoa/evidence/doop-lab/` | **Executado localmente em M25:** 6/6 frames importados; 5 fluxos preservados no storyboard; 14 tokens locais; dry-run sem escrita. M6 continua sendo a evidência remota das 35 operações concluídas. |
| D — CLI × MCP | Composição de B e mesmo runtime/argumentos | **Executado:** MCP stdio/cliente real; 30 ferramentas com schemas; 900 PNGs, MP4 e frames decodificados com igualdade exata. O incidente histórico não se reproduziu e permanece aberto. |

## Critérios de encerramento

- Matriz atualizada com resultados M25 e links para os artefatos.
- Ambos os cenários audiovisuais produzidos por motores Motion e inspecionados visualmente.
- Doop classificado de acordo com as operações realmente homologadas em M6 e suas limitações externas.
- CLI/MCP exercitados em composição equivalente; a divergência foi reproduzida no job Node 22 e segue aberta sem causa raiz após replay focado inconclusivo em outro runtime. Um run posterior também falhou no determinismo same-machine, com quatro frames finais divergentes apesar dos intermediários iguais; o replay em ambiente diferente permaneceu inconclusivo.
- Relatório [`M25_INTEGRATED_VALIDATION.md`](../reports/M25_INTEGRATED_VALIDATION.md), verificações proporcionais, commits atômicos em `main` e push; runs remotos anteriores reproduziram falhas de paridade CLI × MCP e de determinismo same-machine em execuções distintas. O run mais recente passou em Node 20/22/24, Python, Skills e determinismo, mas não apaga nem resolve os incidentes anteriores. M25 permanece parcial e a ocorrência de renderização continua aberta.

**Classificação: PARCIAL.** Capacidades locais A/B e execução CLI/MCP foram demonstradas. O controle de qualidade audiovisual permanece `PARTIAL` por avisos heurísticos preservados; Doop permanece `PARTIAL` pelas limitações externas documentadas em M6. As divergências Node 22/FFmpeg 6 em CLI/MCP e no gate same-machine permanecem abertas: replays focados no host Node 24/FFmpeg 8 não as reproduziram nem identificaram a causa. O run remoto mais recente passou, mas não resolve falhas anteriores sem correção e causa identificada. Não houve alteração de parâmetros, supressão de falhas ou retries para mascarar os resultados. Consulte a seção e evidências de CI no relatório M25.
