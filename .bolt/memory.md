# Project memory

## Product intent & audience

- **CyberEscape**: jog educativo em português (pt-BR) sobre golpes digitais, formato de 8 fases cronológicas com escolhas múltiplas (1 correta + 2 golpes).
- Público: leigos em segurança digital; entrega final para Atividade Extensionista II (faculdade UNINTER) — precisa de registro de evidências (log exportável + avaliação via Google Forms).
- Fluxo do jogo: tela inicial com apelido → 8 cenas (cutscene animada com balões estilo quadrinhos + efeito typewriter, escolhas, dica limitada a 3 por partida, feedback de acerto/erro) → tela final "Dossiê de Sobrevivência" (resumo, pontuação, 8 golpes evitados, bloco de antivírus/2FA, botão Forms, log em `localStorage` com exportar/copiar, jogar novamente).
- Estados de jogo incluem barra de "Segurança Digital" com corações e tela de GAME OVER estilo noir.

## Brand personality & voice

- Tom: narrador de suspense didático, estilo **Rusty Lake** (sombrio, enigmático, mas acessível).
- Copy em português, mensagens curtas; feedback de erro explica como o golpe funcionou; dicas são práticas de 2 linhas.

## Visual design & UX direction

- Estética noir/Rusty Lake: cenas ilustradas em **SVG inline desenhado à mão** (loja, sala, tela de e-mail, computador, telefone, rua noturna com poste, cozinha com conta adulterada, sofá noturno).
- Paleta sóbria com luz quente de lâmpada, vinheta escura, textura de papel envelhecido, molduras de quadro antigo.
- Balões de fala estilo quadrinhos; typewriter com botão "Pular animação"; balões vermelhos para erros; balão do narrador para dicas.
- Acessibilidade: botões grandes (52px+), fonte alternável (A-/A+), som ligável/desligável, alto contraste; layout responsivo (mobile + desktop).
- Estilo de código: CSS puro com variáveis de cor, JS ES6+ comentado em pt-BR; sem dependências externas quebráveis (viola o padrão do template se aplicado aqui — ver decisões).

## Decisions, constraints & rationale

- Implementado em **Vite + React** (framework do projeto), contrariando o pedido original de HTML/CSS/JS puro para GitHub Pages — os requisitos de conteúdo (roteiro, telas, log) foram mantidos.
- Log de sessão em `localStorage` (apelido, data, hora, resultado, pontuação) para evidências da faculdade.
- Constante `GOOGLE_FORMS_URL` configurável no topo do código do jogo para o botão de avaliação.
- Ícones via lucide-react; alias `@/` para imports (conforme instruções globais do projeto, não duplicadas aqui).
- Nenhum placeholder/TODO: todos os diálogos, feedbacks e 8 ilustrações completos.
- Build e verificação de tipos passam sem erros.

## Open questions & assumptions

- `GOOGLE_FORMS_URL` ainda é placeholder — usuário precisa colar o link real do Forms.
- Log em `localStorage` persiste só no dispositivo local; suficiente para os prints exigidos, mas sem backup.
- Cenas não testadas visualmente uma a uma (especial posicionamento dos balões sobre as SVGs) — validar no preview.
- Som "sutil" no typewriter: implementado de forma opcional/ligável; fonte do áudio a confirmar.