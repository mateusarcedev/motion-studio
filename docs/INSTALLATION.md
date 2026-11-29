# Instalar o Motion Studio

O comando principal instala o CLI, o Core e as Skills oficiais no projeto atual:

```bash
npx @technomanceer/motion-studio init
```

Esse comando funciona em uma pasta vazia ou em um projeto existente. Em uma pasta vazia, cria um `package.json` mínimo. Em um projeto existente, preserva as configurações atuais e adiciona as dependências exatas do Motion Studio. A candidata `1.0.0-beta.1` ainda aguarda publicação; até lá, o npm resolve a versão atualmente marcada como `latest` (`1.1.1`).

## Preparar o computador uma vez

1. Instale [Node.js 20 ou superior](https://nodejs.org/) e abra um terminal novo.
2. Instale os componentes de vídeo do seu sistema:

   **Ubuntu/Debian**

   ```bash
   sudo apt update && sudo apt install -y python3 ffmpeg
   ```

   **macOS com Homebrew**

   ```bash
   brew install python ffmpeg
   ```

   **Windows:** a execução nativa não foi homologada. Use WSL 2 com Ubuntu e siga os comandos de Linux.

3. Abra o terminal na pasta do seu projeto e execute o comando `init` acima.
4. Se quiser conferir o computador antes de produzir, rode o diagnóstico opcional:

   ```bash
   npx motion doctor
   ```

Se o diagnóstico indicar Chromium ausente, no projeto rode:

```bash
npx --no-install playwright-core install chromium
```

Em Linux com bibliotecas do sistema ausentes, use o comando informado pelo diagnóstico, normalmente:

```bash
npx --no-install playwright-core install --with-deps chromium
```

O último comando pode pedir senha de administrador para instalar componentes do sistema. O Motion não instala software do sistema sem esse consentimento.

## O que a instalação faz

- Instala versões exatas e alinhadas do CLI, Core e pacote de Skills como dependências do projeto. Não instala o Motion globalmente.
- Copia as Skills autorizadas pelo catálogo público para `.agents/skills/`; cria também os links de Skill em `.claude/skills/` quando aplicável.
- Cria `motion.config.json`, `motion/brand/`, `motion/projects/`, `motion/out/` e `.motion/install.json` sem sobrescrever arquivos existentes.
- Detecta conflitos, preserva conteúdo diferente e registra hashes para conferir Skills e instalação.
- Não instala nem configura o provedor/agente de IA, não conecta o Doop e não altera configurações globais do usuário.

O comando oficial instala o perfil padrão com as 17 Skills públicas desta versão. A seleção de perfis menores é uma opção avançada da CLI; o primeiro uso não exige parâmetros adicionais.

## Usar com um agente

Abra a pasta inicializada no Codex CLI, Claude Code ou outro agente com acesso ao terminal. As Skills são encontradas pelo agente automaticamente; não é preciso selecionar uma Skill. Experimente:

> Crie um vídeo vertical de 15 segundos para divulgar minha loja de plantas. Use tons verde-escuros e cobre, inclua o nome Jardim do Norte e termine com “Visite a loja”. Salve o MP4 em `motion/out/jardim-do-norte.mp4` e me mostre o resultado do QA.

O agente pode usar `studio-director` para escolher o fluxo e o CLI instalado localmente para renderizar. O Motion Studio não exige uma API de IA paga; o plano do agente pode ter suas próprias condições.

O servidor MCP é uma opção adicional. A instalação não modifica configurações de MCP de agentes. Para conectá-lo manualmente, veja [MCP.md](MCP.md). O cliente é que inicia o processo local por `stdio`.

## Agentes e validação

O instalador prepara diretórios de Skills genéricos para agentes compatíveis. A integração com MCP varia por cliente; a instalação de Skills sozinha não significa que o MCP foi conectado.

| Cliente | Estado documentado |
|---|---|
| Codex CLI 0.172.0 | Instalação beta e geração via Motion MCP local por `stdio` verificadas; QA de mídia PASS e QA de frames WARN. Ver relatório de release. |
| Claude Code | Smoke de MCP stdio na M6; produção completa da beta não homologada. |
| Google Antigravity | Smoke de MCP na M6; produção completa da beta não homologada. |
| OpenCode | Chamadas MCP reais na M6; encerramento isolado parcial; produção completa da beta não homologada. |
| Gemini CLI | Não estava instalado para homologação. |

Consulte o [relatório de compatibilidade do instalador](reports/INSTALLER_COMPATIBILITY_REPORT.md), a [matriz de compatibilidade](COMPATIBILITY.md) e o [guia MCP](MCP.md).

## Erros comuns

| Mensagem | O que fazer |
|---|---|
| `npx` não encontrado ou Node antigo | Instale Node.js 20 ou superior e abra um terminal novo. |
| Python 3 ou FFmpeg ausente | Use a instrução Ubuntu/Debian ou macOS acima; depois rode `npx motion doctor`. |
| Chromium ausente | Rode `npx --no-install playwright-core install chromium` na pasta do projeto. |
| A Skill não aparece no agente | Confirme que o agente abriu a mesma pasta onde rodou `init`; feche e reabra o projeto. |
| Conflito em arquivo existente | A instalação preservou o arquivo. Confira o relatório; use `--force` somente se quiser substituir o conteúdo com backup. |
| A instalação foi interrompida | Rode novamente o mesmo comando `init`; o instalador retoma e confere os arquivos. |

## Segurança e privacidade

- As dependências npm são adicionadas localmente e instaladas sem executar scripts de instalação de terceiros.
- A instalação não envia arquivos do projeto a um serviço externo. Um agente de IA conectado pode processar o conteúdo conforme a política e o plano desse serviço.
- A configuração do MCP é por `stdio` local. Não abra portas nem encaminhe `stdout` do servidor para logs.
- A hidratação de assets remotos exige ação explícita e passa por validação de URL, origem, tamanho e licença.
- Veja as limitações de provedores externos em [MCP.md](MCP.md) e os incidentes de paridade em [DETERMINISM.md](DETERMINISM.md).
