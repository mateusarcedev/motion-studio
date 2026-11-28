# Missão 24C — Paridade, catálogo e estabilização

## Estado

**Parcial.** Referência inicial: `3cfb15af6f55070dca7d010a603af8e3cd7e9bf8`, `main` limpa e sincronizada. O catálogo Python foi recuperado; a captura de paridade por segmento foi validada em CI e os hashes ficaram iguais entre Node 20/22/24 no runner Intel/AWS. A causa da divergência histórica CLI × MCP não foi identificada; não há correção nem regressão associada. O relatório está em [`M24C_STABILIZATION.md`](../reports/M24C_STABILIZATION.md).

## Plano e aceitação

- [x] Confirmar branch, HEAD, working tree e referência remota.
- [x] Ler as instruções, políticas, planos e relatórios M24/M24B aplicáveis.
- [x] Inspecionar runs e artefatos `46106703492`, `46108296635`, `46107491931`, `46109037653` e histórico `45884408723`; baixar e comparar `15248270932` e `15248339059`.
- [x] Fazer replays independentes sobre as entradas históricas preservadas e comparar streams, intermediários e metadados. Os replays passaram, mas não reproduziram os MP4s históricos; resultado inconclusivo.
- [x] Investigar histórico, referências, contratos e implementações equivalentes dos três scripts Python.
- [x] Restaurar os scripts válidos a partir do upstream identificado e executar os dois contratos em modo offline, sem stubs.
- [x] Reclassificar os testes no catálogo e validar descoberta/classificação; Jianying continua manual.
- [ ] Identificar uma causa reproduzível da paridade, corrigir o motor e adicionar regressão ligada a essa causa.
- [x] Ampliar a captura de ambiente/argv FFmpeg e preservar relatórios compactos de sucesso/falha, sem alterar outputs do render.
- [x] Executar verificações locais proporcionais: testes Python direcionados, catálogo/seletor, integridade de Skills, sintaxe, diff e inspeção de seleção; sem suíte completa local.
- [x] Avaliar o release gate; não executar: Node 20/22 não estão instalados localmente, `npm whoami` retornou HTTP 401 e o gate modifica tarballs e relatório pré-existentes em `dist/packages`/`docs/reports`.
- [x] Executar replay focado pós-push em Node 20: 3/3 rodadas passaram e uma reprodução no Xeon do CI passou com artefato preservado; nenhum resultado resolve a causa.
- [x] Comparar a matriz Node 20/22/24: `46115140711` mostrou saídas diferentes enquanto Node 22 rodou em AMD/Azure; hashes adicionados por segmento foram validados em `46160121733`, quando os três runtimes rodaram em Intel/AWS e produziram saídas idênticas. A causa histórica CLI × MCP continua desconhecida.
- [x] Corrigir o import `readdir` ausente na instrumentação de segmentos, detectado pelo run [46159262442](https://github.com/mateusarcedev/motion-studio/actions/runs/46159262442); o erro impediu as comparações naquele run, e o caso direcionado passou localmente após a correção em `3a7bf3b`.
- [x] Acompanhar o CI abrangente em `3a7bf3b`: [run 46160121733](https://github.com/mateusarcedev/motion-studio/actions/runs/46160121733) aprovado em Node 20/22/24, Python, Skills/catálogo e determinismo; registrar hashes por segmento, artefatos e tempos no relatório.
- [x] Confirmar `main` limpa e sincronizada com `origin/main` após o envio dos commits finais.

## Limites preservados

- A execução verde isolada e retries não comprovam resolução.
- Sem causa identificada, a divergência permanece inconclusiva e não será mascarada com tolerâncias ou alterações no contrato de render.
- Os artefatos e scripts temporários de usuário não devem ser sobrescritos; os resultados completos ficam referenciados pelos artefatos retidos no CI.
- A Missão 24B continua historicamente parcial no seu encerramento. M24C fecha a lacuna posterior do catálogo Python, mas não reescreve aquele estado histórico.

