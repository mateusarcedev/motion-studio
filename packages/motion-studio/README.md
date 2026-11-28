# @technomanceer/motion-studio

Instalador do Motion Studio. Depois de publicada a beta:

```bash
npx @technomanceer/motion-studio@beta init --with-package-json
```

Execute na pasta do projeto. O instalador adiciona localmente o CLI, o Core e o catálogo público de Skills, cria a estrutura inicial do Motion e roda o diagnóstico. Com um `package.json` existente, remova `--with-package-json`.

O instalador não instala o agente de IA, não configura o servidor MCP e não instala Python, FFmpeg nem componentes do sistema. Para começar e resolver pré-requisitos, consulte o [guia de instalação](https://github.com/mateusarcedev/motion-studio/blob/main/docs/INSTALLATION.md).
