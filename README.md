# Motion Studio — beta

Crie vídeos, stories, carrosséis e páginas com um agente de IA, usando instruções em linguagem natural. O Motion Studio instala no seu projeto as ferramentas locais e as Skills que ajudam o agente a planejar, produzir e revisar o material.

**Versão preparada:** `1.0.0-beta.1`. Ela ainda não foi publicada. O comando de instalação abaixo estará disponível depois da autorização de publicação.

## Veja exemplos

Estas produções foram feitas pelo Motion Studio. Os vídeos e seus relatórios de QA são da validação da Missão 25.

- [Assistir ao vídeo vertical de 15 segundos](docs/assets/demo/herbario-vertical-15s.mp4) · [folha de contato e QA](projects/mission-25/evidence/m25-20261128-07-a-mp4-contact-sheet.png)
- [Assistir ao vídeo institucional de 30 segundos](docs/assets/demo/herbario-institutional-30s.mp4) · [folha de contato e QA](projects/mission-25/evidence/m25-20261128-07-b-mp4-contact-sheet.png)
- [Ver as imagens de uma landing page responsiva](docs/assets/demo/website-desktop.png) e de um carrossel [no guia de produção](docs/PRODUCTION_GUIDE.md).

## Instalar

O Motion Studio precisa de Node.js 20 ou superior. Instale-o uma vez pelo [site oficial do Node.js](https://nodejs.org/). Python, FFmpeg e Chromium também são necessários para renderizar vídeos. As instruções de instalação por sistema estão abaixo; o diagnóstico `npx motion doctor` fica disponível depois que o Motion Studio for instalado no projeto.

No Ubuntu ou Debian, Python e FFmpeg podem ser instalados com:

```bash
sudo apt update && sudo apt install -y python3 ffmpeg
```

No macOS com Homebrew:

```bash
brew install python ffmpeg
```

No Windows, use o WSL 2 com Ubuntu. A execução nativa do Windows não está homologada.

### No seu projeto

Abra o terminal na pasta do projeto e rode:

```bash
npx @technomanceer/motion-studio@beta init --with-package-json
```

Se a pasta já tiver um `package.json`, retire `--with-package-json`. O instalador adiciona o Motion Studio ao projeto, instala as Skills públicas e configura os locais de descoberta dos agentes sem sobrescrever arquivos existentes. A instalação beta fica local ao projeto, não global.

Depois da instalação, confira os requisitos do computador:

```bash
npx motion doctor
```

Se o diagnóstico disser que o Chromium está ausente, rode uma vez na pasta do projeto:

```bash
npx --no-install playwright-core install chromium
```

Em algumas distribuições Linux, o navegador também precisa de bibliotecas do sistema. Nesse caso, o comando indicado é:

```bash
npx --no-install playwright-core install --with-deps chromium
```

O instalador beta ainda não está publicado no npm; antes da publicação, esse comando não poderá baixar a beta. O mantenedor pode validar o mesmo fluxo localmente pelos tarballs gerados pelo release gate.

Mais detalhes: [guia de instalação](docs/INSTALLATION.md).

## Criar seu primeiro vídeo

Abra a pasta do projeto no Claude Code, Codex ou outro agente que consiga trabalhar com os arquivos e executar comandos locais. O instalador disponibiliza `studio-director`; descreva o que quer criar, sem selecionar Skills manualmente.

Experimente este pedido:

> Crie um vídeo vertical de 15 segundos para divulgar minha loja de [tipo de produto]. Use [cores ou estilo desejado], inclua o nome [nome da loja] e termine com [chamada para ação]. Faça as perguntas essenciais, produza o vídeo e salve o MP4 final em `motion/out/minha-loja.mp4`. Depois me mostre o caminho do arquivo e o resultado do controle de qualidade.

O agente prepara a direção e a composição, usa a CLI local para renderizar e informa o caminho do resultado. Os arquivos de projeto ficam em `motion/projects/`; o caminho de saída pedido fica em `motion/out/`. É possível pedir uma página web, carrossel ou story da mesma forma.

O motor Motion roda localmente. O uso de um agente de IA é separado e pode depender do plano ou serviço desse agente; o Motion Studio não exige uma API de IA paga.

## Agentes

Os testes históricos do MCP estão descritos na [matriz de compatibilidade](docs/COMPATIBILITY.md) e no [relatório de instalação](docs/reports/INSTALLER_COMPATIBILITY_REPORT.md). A homologação de Skills ou de MCP não significa que toda versão do cliente foi testada com esta beta.

- **Codex CLI 0.172.0:** a instalação beta e a geração de um MP4 novo usando as Skills e o Motion MCP local por `stdio` foram verificadas. A QA de mídia passou; a QA heurística dos frames avisou sobre repetição visual. Detalhes e a configuração isolada usada no teste estão no relatório de release.
- **Claude Code:** cliente MCP stdio testado na M6; produção de ponta a ponta com a beta não homologada.
- **Google Antigravity:** smoke test MCP na M6; produção de ponta a ponta com a beta não homologada.
- **OpenCode:** chamadas MCP reais testadas; encerramento isolado ficou parcial. Produção de ponta a ponta com a beta não homologada.
- **Gemini CLI:** não homologado neste ambiente.

O MCP local é opcional para o fluxo básico pela CLI. Para configurá-lo, veja [MCP e clientes compatíveis](docs/MCP.md). O Doop é opcional e não é necessário para criar vídeos.

## Problemas comuns

- **O comando `npx` não existe:** instale Node.js 20 ou superior e abra um terminal novo.
- **O diagnóstico aponta Python ou FFmpeg:** use a instrução do seu sistema acima e rode `npx motion doctor` novamente.
- **O diagnóstico aponta Chromium:** siga o comando que aparece nesta página ou no próprio diagnóstico.
- **O agente não encontra a Skill:** feche e abra novamente o projeto no agente, na pasta onde executou `init`.
- **O render falha:** rode `npx motion doctor`, confira a mensagem do comando e peça ao agente para corrigir o erro antes de entregar o arquivo.

## Limitações conhecidas

- Esta é uma versão beta. A divergência intermitente de paridade entre CLI e MCP e a divergência de determinismo observada no CI permanecem abertas, documentadas e sem causa raiz identificada. Um CI verde isolado não as resolve.
- QA técnica não substitui a revisão visual humana. Na campanha Herbário de Névoa, o QA de mídia passou, mas algumas heurísticas de repetição visual emitiram `WARN`.
- O Doop é opcional e possui limitações de tokens globais, biblioteca/expansão de componentes, upload de fontes e CAS atômico. A integração não promete vídeo editável como timeline nativa.
- Node.js, Python 3, FFmpeg e Chromium precisam estar disponíveis localmente. A configuração de componentes de sistema pode pedir senha de administrador.
- A beta ainda não foi publicada e o projeto não instala nem configura um agente de IA por você.

## Mais informações

- [Guia de produção](docs/PRODUCTION_GUIDE.md)
- [Instalação e solução de problemas](docs/INSTALLATION.md)
- [Configuração do MCP](docs/MCP.md)
- [Notas da versão beta](docs/releases/1.0.0-beta.1.md)
- [Licenças de código, Skills e assets](creative-core/THIRD_PARTY.md)
- [Changelog](CHANGELOG.md)
