# @technomanceer/motion-studio

Instalador oficial do Motion Studio:

```bash
npx @technomanceer/motion-studio init
```

Execute na pasta do projeto. Em uma pasta vazia, o instalador cria um `package.json` mínimo. Em um projeto existente, preserva as configurações e adiciona localmente o CLI, o Core e o catálogo público de Skills. Também cria a estrutura inicial do Motion; o diagnóstico pode ser executado separadamente com `npx motion doctor`.

O instalador não instala o agente de IA, não configura o servidor MCP e não instala Python, FFmpeg nem componentes do sistema. Para começar e resolver pré-requisitos, consulte o [guia de instalação](https://github.com/mateusarcedev/motion-studio/blob/main/docs/INSTALLATION.md).
