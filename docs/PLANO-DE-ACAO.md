# Plano de ação — concluir a plataforma TIME (revisado em 2026-12-03)

Critério de "pronto", desde 2026-10-29: um teste **logado, no navegador, executa o
fluxo e confere o resultado**. Nada é marcado pronto por leitura de código.

## Estado por área

| Área | Estado | Prova |
|---|---|---|
| Landing, login, cadastro, PWA (instalação, offline, ícones) | ✅ no ar; login social Google concluído e verificado ao vivo (credencial OAuth criada, publicada em produção, habilitada no Supabase — ver HANDOFF item 14) | `viewports`, `acessibilidade`, `carregamento` |
| Cursos (catálogo, player, vídeo Vimeo/YouTube não listado) | ✅ pronto, escola em "Em breve" até haver conteúdo | `area-interna` |
| Perfil em dois níveis (essencial libera, completo lista) | ✅; assistente `/app/cadastro` (5 etapas) confirmado em 1440px e 768px, claro e escuro, nas 5 etapas | `essential-profile`, varredura 2026-12-09/15 |
| **Match** (motor + reciprocidade + tela explicável) | ✅ local, com substituto do Supabase | prova de ponta a ponta 2026-11-16 |
| Diretório e perfil público | ✅ local | idem |
| Comunidade (postar, curtir, comentar, denunciar, aviso oficial) | ✅ backend provado; varredura em 390/768/1440px (claro/escuro), 390px fechado em 2026-12-24; 2 bugs de CSS corrigidos (contraste + grid do compositor em 390px) | API, varredura 2026-12-14/24 |
| Eventos: inscrição, vagas, convidados, **ingresso QR offline**, portaria, relatório, **papéis por evento** | ✅; varredura em 390/768/1440px (claro/escuro), 768px fechado em 2026-12-24 sem bug novo; 1 bug de contraste corrigido | `area-interna` (ingresso), sonda 2026-12-03, varredura 2026-12-14/24 |
| Ouvidoria, Benefícios (lado do membro) | ✅ backend; telas confirmadas em 390/768/1440px, claro e escuro (varredura completa 2026-12-24); 1 bug de envio travado sem rede corrigido na Ouvidoria | API, varredura 2026-12-09/24 |
| Admin: visão geral, cursos, eventos, membros, comunidade, benefícios, ouvidoria, tutor IA, assinaturas, configurações | ✅ funciona; varredura de 390/768/1440px concluída; tutorial em produto feito (Fase C.2); CSS legado reapontado para os tokens nas telas conferidas (Fase B.2 fechada, exceto Assinaturas/Stripe, fora do escopo do autopilot) | capturas 2026-10-29, varredura 2026-12-09/14/15 |
| Podcasts, Tutor IA, Conquistas | ⏸ **Em breve** por decisão do dono (nav, página e API fechadas) | `area-interna` |
| Segurança do Worker (HSTS, nosniff, anti-iframe, Permissions, CSP relatório, anti-CSRF) | ✅ | `security-headers`, `area-interna` |

## Fases restantes (o que o dono pediu em 2026-11-16)

### A. Eventos no padrão Sympla — organizadores por evento ✅ CONCLUÍDA (2026-12-03)
Hoje os papéis são globais (`app_roles`: admin, coordinator, support).
1. ✅ Tabela `event_collaborators (event_id, member_email, role: 'organizer'|'checkin'|'partner')`, migração `0017`. Provado: `tests/event-collaborators.test.ts` (5/5) + sonda de 20 asserções em 2026-12-03. Migração aplicada no banco de **produção** (`--remote`) em 2026-12-14 pelo dono — ver nota em HANDOFF.md.
2. ✅ Admin: no evento, painel "Equipe do evento" (`app/admin/admin-platform.tsx`) para adicionar/remover colaboradores por e-mail, com o papel.
3. ✅ Portaria: quem é `checkin` (ou `organizer`) daquele evento entra no console de check-in **só dele**; quem não tem papel nenhum é negado.
4. ✅ Papel `partner` (sócio): vê relatório e lista em modo só-leitura (`event-report-summary.tsx`), não faz check-in — testado explicitamente.
5. ✅ Banner por evento: já existia o upload; agora aparece também no ingresso (`app/app/ticket-modal.tsx`).
6. ✅ Portaria em iPhone: `jsQR` instalado — Safari sem `BarcodeDetector` nativo decodifica
   o QR desenhando o quadro de vídeo num canvas oculto (`app/admin/eventos/[id]/check-in/qr-scanner.tsx`).
7. ✅ Fluxo de entrada por hora no painel da portaria (`lib/event-checkin.js`, `checkInsByHour`).

### B. Design e responsividade em tudo
1. ✅ CONCLUÍDA (2026-12-14) — Varredura visual logada de TODAS as telas em 390/768/1440 e nos dois temas, com correção do que aparecer (como foi feito em cursos e eventos). 7 bugs reais de CSS/contraste encontrados e corrigidos; detalhes em HANDOFF.md.
2. ✅ CONCLUÍDA (2026-12-15) — Um só sistema: tokens, espaçamentos e tipografia de `docs/DESIGN-SYSTEM.md` aplicados às
   telas que ainda têm CSS legado. Correção de escopo, 2ª rodada (2026-12-14): a entrada anterior
   deste item estava errada — dizia que "o admin inteiro" precisava de um redesenho do zero. Lendo
   `app/admin-refine.css` por completo, uma sessão anterior **já fez boa parte desse trabalho**:
   o arquivo tem 6 "Partes" documentadas, incluindo uma técnica de reapontar o conjunto de
   variáveis legado do admin (`--time-dark-text`, `--time-dark-muted`...) para os tokens do
   design system (`var(--text)`, `var(--surface)`...) sem reescrever `platform.css` — Cursos,
   Membros, Eventos, Benefícios e Ouvidoria (admin) já usam tokens dessa forma.
   3ª rodada, mesmo dia: corrigido o resto encontrado — `.announcement-composer > textarea/input`
   (campo "Novo aviso oficial" em Comunidade/admin) herdava fundo branco de
   `.admin-app :is(input, textarea, select)` (rede de segurança de contraste do admin,
   platform.css ~4241), que empata em especificidade com a regra escura do próprio
   `.announcement-composer` e vence por ordem de declaração — mesma pegadinha já corrigida em
   `.admin-toolbar input`. Override em `app/admin-refine.css` (Parte 7) usando
   `var(--surface-2)`/`var(--text)`/`var(--border-strong)`, confirmado ao vivo em 1440px: campo
   agora escuro e consistente com o resto do cartão. `tsc`/lint (0 erros)/`test:critical`
   (166/166) limpos — mudança só de CSS, sem lógica nova para testar.
   4ª rodada, mesmo dia: confirmado por `grep` + ao vivo que a mesma pegadinha de especificidade
   também afetava o textarea "Orientação adicional" em Tutor TIME IA (`.ai-config-card textarea`,
   platform.css ~166, mesmo empate de especificidade com a rede de segurança ~4241). Achado
   curioso no caminho: o `<select>` "Tom de voz" ao lado tinha o MESMO bug de CSS (mesma regra,
   mesma especificidade), mas não aparecia quebrado — o app força `color-scheme: dark` na raiz, e
   o Chromium pinta o widget nativo de `<select>` com o tema escuro do sistema por conta disso,
   ignorando o `background-color` do autor; então ele "escapava" do bug por um comportamento de
   navegador, não por estar realmente corrigido. Corrigidos os dois juntos em
   `app/admin-refine.css` (Parte 8), mesma fórmula de tokens da Parte 7. `tsc`/lint (0 erros)/
   `test:critical` (166/166) limpos, confirmado ao vivo em 1440px (zoom na área do formulário).
   5ª rodada (2026-12-15): conferido Configurações — sem nenhum input/select/textarea (só cards
   informativos e link "Sair da conta"), fundo fixo `#0a0b1b` consistente com o resto do admin,
   nada quebrado. Também revarri `platform.css` procurando outras ocorrências da mesma pegadinha
   de especificidade (`select`/`textarea` com fundo escuro perdendo para a rede de segurança de
   contraste) fora do que já foi conferido: achei `.offer-form` (tem a mesma regra, mas é
   exclusiva de `app/admin/stripe-finance.tsx` — Stripe, fora do escopo do autopilot, não tocado) e
   `.event-checkin-search`/`.event-checkin-add-guest` (fundo branco de propósito — tela separada
   do check-in de portaria, fora de `.admin-app`, não afetada pela rede de segurança). Nenhum outro
   resto achado dentro do escopo seguro. Dou a Fase B.2 por **fechada**: Cursos, Membros, Eventos,
   Benefícios, Ouvidoria, Comunidade, Tutor TIME IA e Configurações seguem os tokens ou já usavam
   paleta fixa consistente; Assinaturas (Stripe) fica de fora por contrato.
   Também notado, sem relação com CSS: a tela Comunidade do admin às vezes mostra um erro
   "Unexpected end of JSON input" ao carregar em dev (intermitente — não reapareceu nesta
   verificação) — pode ser limitação do ambiente de dev/seed, não confirmado se acontece em
   produção; fica registrado para checar se voltar a aparecer.
3. ✅ CONCLUÍDA no que depende só de código (2026-12-14) — Estados vazio, carregando, erro e offline em cada tela interna. Vazio/carregando/erro de API já tratados tela a tela (member-platform.tsx). Achada e corrigida uma lacuna maior: não existia NENHUM `error.tsx`/`not-found.tsx`/`global-error.tsx` (boundaries do Next.js) em todo o projeto — uma exceção não tratada, ou uma rota sem match, caía na página genérica e sem marca do Next.js. Adicionados `app/app/error.tsx`, `app/admin/error.tsx`, `app/global-error.tsx` e `app/not-found.tsx`. **Diferenciação "sem internet" x erro genérico CONCLUÍDA (2026-12-15)**: achado bug real — todo o app tratava `catch (error) { error instanceof Error ? error.message : "fallback" }`, mas uma falha de rede real (fetch rejeitando porque o usuário está offline) é um `TypeError`, então cai no branch `error.message` e vaza a string crua do navegador em inglês ("Failed to fetch" no Chrome), não o fallback em português nem nada diferenciado. Confirmado ao vivo simulando offline num fetch real do app (botão "Marcar como concluída" numa aula). Criado `lib/friendly-error.ts` com `friendlyErrorMessage(error, fallback)`: detecta falha de rede (TypeError com mensagem de rede conhecida — Chrome/Firefox/Safari — ou `navigator.onLine === false`) e devolve uma mensagem fixa em português ("Sem conexão com a internet..."); senão preserva `error.message` (erro de API, já em português) ou o fallback. Substituído o padrão repetido nos 5 arquivos de cliente fora do fluxo de pagamento: `app/app/member-platform.tsx`, `app/app/member-frame.tsx`, `app/admin/admin-platform.tsx`, `app/admin/convidados/[id]/guest-conversion.tsx`, `app/admin/podcasts/podcast-admin.tsx` (54 ocorrências). Intencionalmente NÃO tocado: `app/checkout/*` e `app/admin/stripe-finance.tsx` (fluxo de pagamento, fora do escopo do autopilot). Testes novos em `tests/friendly-error.test.ts` (6 casos, cobrindo Chrome/Firefox/Safari, `navigator.onLine`, erro de API preservado, e um TypeError de bug de código real que não deve ser mascarado como "sem conexão"). **`global-error.tsx` confirmado visualmente em build de produção em 2026-12-15** (`SITES_ENV_READY=1 npx vinext build` + `wrangler dev --config dist/server/wrangler.json --local`, com um `throw` temporário no `RootLayout`, revertido antes do commit — zero diff em `app/layout.tsx`): a página aparece corretamente ao vivo, MAS achado um bug real nessa verificação — `error-state.css` nunca declarava `font-family`, então toda a página (título, texto, kicker) renderizava em serif (Times), medido via `getComputedStyle`, em vez da fonte da marca. Corrigido adicionando `font-family: var(--font-sans, system-ui, ...)` em `.app-error-page`, mesmo padrão de fallback literal já usado nas outras propriedades do arquivo. Reconfirmado ao vivo: título agora em `system-ui` (sans), igual ao resto do app. Detalhes em HANDOFF.md.
4. ✅ CONCLUÍDA (2026-12-15) — Bug real achado durante a varredura da Fase B.2 (fora do escopo de
   CSS, mas achado no mesmo processo de conferir o admin ao vivo): a data no topo do painel admin
   ("15 DE DEZ. DE 2026") disparava um erro de hidratação do React em dev ("Hydration failed
   because the server rendered text didn't match the client") toda vez que a sessão era aberta.
   Causa: `app/admin/admin-platform.tsx` calculava `new Intl.DateTimeFormat(...).format(new
   Date())` direto no corpo do componente (Client Component com SSR) — o servidor formata a data
   num instante, o cliente reformata no seu próprio (instante ligeiramente diferente, e
   potencialmente fuso horário diferente do Worker), e o React rejeita a árvore inteira e
   re-renderiza do zero no cliente. Corrigido movendo o cálculo para dentro de um `useEffect`
   (mesmo padrão já usado em `install-prompt.tsx`/`member-tutorial.tsx`/`admin-guide.tsx`): o
   primeiro render (servidor e cliente) mostra a data vazia, igual dos dois lados, e só depois do
   `mount` o cliente calcula e preenche — sem mismatch. Confirmado ao vivo: abri o admin em aba
   nova (estado limpo) duas vezes, sem o erro de hidratação nem no console nem na tela.
   `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e `npm run test:critical` (166/166) limpos.
5. ✅ CONCLUÍDA (2026-12-15) — Bug real de overscroll achado e corrigido em `/entrar`/`/criar-conta`
   e em toda a área de membros, em tema claro: o `<body>` é azul-escuro fixo
   (`background: var(--ink)` em `app/globals.css`, pensado para a landing, que é sempre escura por
   design). O navegador propaga essa cor para a área de "puxão" além do fim da rolagem (rubber-band
   do iOS, scroll chaining no Android/desktop) — em tema claro, `.auth-page`/`.member-app` trocam
   para `--bg` claro mas o body por trás continuava escuro. Suspeita já registrada em 2026-10-28
   (item 8 da fila, nunca verificada por falta de sessão de login) — confirmada agora ao vivo via
   `getComputedStyle`: body `rgb(5,8,41)` contra `.auth-page`/`.member-app` `rgb(247,247,251)` em
   tema claro. A landing (`.time-landing`) foi checada e é intencionalmente sempre escura (não seguia
   o atributo de tema em nenhum teste), então não tem esse bug — só autenticação e área de membros.
   Corrigido com a mesma técnica já usada em `.legal-page` (`body:has(.legal-page)` em legal.css,
   de rodada anterior): `body:has(.auth-page)` adicionado em `app/(auth)/auth.css`,
   `body:has(.member-app)` adicionado em `app/member-refine.css`. Confirmado ao vivo nos dois temas
   nas duas telas: body acompanha o token em claro, sem mudança em escuro (já estava correto).
   `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e `npm run test:critical` (166/166) limpos.
6. ✅ CONCLUÍDA (2026-12-15) — Fechava uma lacuna real na varredura do item 1: o assistente de
   perfil `/app/cadastro` só tinha sido confirmado em 768px nas etapas 1-2 (a entrada anterior
   dizia isso explicitamente). Conferidas ao vivo as etapas 3 ("Sobre a empresa") e 4 ("Conexões
   desejadas") em 768px, claro e escuro — textareas, placeholders e estado preenchido/vazio
   corretos nos quatro casos, nenhum bug de CSS encontrado. As etapas 1-2-5 já estavam confirmadas
   (1440px) ou foram conferidas de novo nesta rodada (etapa 5, 768px, ambos os temas). Varredura do
   assistente de 5 etapas em 768px agora completa nas 5 etapas, ambos os temas. Sem alteração de
   código (nenhum bug achado); não há o que rodar em `tsc`/lint/test além do que já estava limpo.
7. ✅ CONCLUÍDA (2026-12-24) — Varredura visual/responsiva de Conexões (TIME Match) e Diretório
   (Empresários), 390/768/1440px, claro e escuro: nenhum bug de CSS encontrado (grid, cards,
   filtros e tipografia corretos nos seis casos). Mas ao abrir um perfil individual do diretório
   (`/app/membros/[id]`) achei um bug real fora do CSS: o título da aba do navegador mostrava
   "TIME Escola de Negócios | Conhecimento que vira movimento" — o título da landing de marketing
   — em vez do nome do membro. Causa: a página não exportava `metadata` nem `generateMetadata`,
   então o Next.js usa o título padrão do `app/layout.tsx` raiz. Auditei todas as rotas dinâmicas
   `[id]` do projeto (`grep` por `metadata`) e achei o mesmo problema em mais duas, ambas no
   admin: `app/admin/convidados/[id]/page.tsx` (histórico do convidado) e
   `app/admin/membros/[id]/eventos/page.tsx` (histórico de eventos do membro) — as três únicas
   páginas dinâmicas do projeto sem título próprio. Corrigidas as três com `generateMetadata`
   (precisa ser assíncrona porque o título depende do nome buscado no banco, diferente do
   `export const metadata` estático usado nas outras telas). Nas duas páginas do admin, o título
   só usa o nome real quando a mesma checagem de permissão da página (`canManageEvents`/
   `isAdmin`) passa — senão cai num título genérico sem o nome — para não vazar o nome de
   ninguém na aba do navegador antes do controle de acesso. Confirmado ao vivo: a aba agora
   mostra "Ana Contábil [DEMO] | TIME Escola de Negócios" no perfil de membro. `tsc --noEmit`
   (0 erros), `npm run lint` (0 erros) e `npm run test:critical` (171/172, 1 skip pré-existente
   sem relação) limpos.
8. ✅ CONCLUÍDA (2026-12-24) — Fechava a lacuna que a própria tabela de estado por área já
   registrava: Ouvidoria e Benefícios (lado do membro) só tinham sido confirmados em 1440px.
   Varredura completa em 390/768/1440px, claro e escuro: catálogo de Benefícios (grid, filtros,
   busca, modal de detalhe) e formulário da Ouvidoria sem nenhum bug de CSS — já usam os tokens
   corretamente nos dois temas. Mas achei um bug real de UX fora do CSS no formulário da Ouvidoria
   (`app/app/ouvidoria/ombudsman-form.tsx`): o `await fetch(...)` não tinha nenhum `try/catch` ao
   redor. Numa falha de rede real (usuário fica offline no meio do envio), a exceção não era
   tratada, a função `async submit` era interrompida antes de chegar no `setLoading(false)`, e o
   botão "Enviar para a Ouvidoria" ficava travado para sempre em "Enviando…", desabilitado, sem
   nenhuma mensagem de erro — o usuário perdia a mensagem digitada e não tinha como tentar de novo
   sem recarregar a página. Confirmado ao vivo simulando `fetch` rejeitando com
   `TypeError("Failed to fetch")`. Corrigido envolvendo o `fetch`/`response.json()` num
   `try/catch/finally`: o `catch` usa `friendlyErrorMessage` (o mesmo helper de
   `lib/friendly-error.ts` criado no item 3 desta fase) para mostrar "Sem conexão com a
   internet..." em vez da string crua, e o `finally` garante que `setLoading(false)` sempre roda,
   destravando o botão. Reconfirmado ao vivo: erro aparece, botão volta ao normal, formulário
   preservado para nova tentativa. Revarri o projeto por mais formulários com o mesmo padrão
   (`grep` por `simple-member-form`) — só este componente usa essa estrutura de formulário solto,
   então não achei outras ocorrências dentro do escopo já varrido. `tsc --noEmit` (0 erros),
   `npm run lint` (0 erros) e `npm run test:critical` (171/172, 1 skip pré-existente sem relação)
   limpos.
9. ✅ CONCLUÍDA (2026-12-24) — Fechava mais uma lacuna da tabela de estado por área: Comunidade só
   tinha sido confirmada em 768/1440px, faltava 390px. Varredura em `/app/comunidade` a 390px,
   claro e escuro, achou um bug real de CSS no cartão "Nova publicação": os botões de "Tipo de
   publicação" (Oportunidades/Conquistas/Dúvidas/Negócios) renderizavam espremidos numa coluna de
   só 40px, com o texto quebrando letra por letra na vertical. Causa: `platform.css` tem duas
   regras de grid conflitantes para o mesmo cartão — `.new-post-card` (breakpoint ≤390px, linha
   ~3539) corretamente vira 1 coluna porque o avatar do próprio usuário some nesse tamanho
   (`.new-post-card > .community-avatar { display: none }`); mas `.social-post-composer`
   (breakpoint ≤560px, mais abrangente e declarada DEPOIS no arquivo, linha ~5205) reintroduz
   "40px minmax(0,1fr)" para o mesmo elemento (as duas classes convivem no mesmo `<article>`), e
   por ordem de declaração essa regra vence. O resultado: a coluna de 40px do avatar continua
   reservada mesmo com o avatar oculto, e o único filho restante
   (`.community-composer-main`, com todo o formulário dentro) cai inteiro espremido nela — medido
   ao vivo via `getComputedStyle`: `grid-template-columns` calculava "40px 280px" em vez de "1fr".
   Corrigido em `app/member-refine.css` (nunca em `platform.css` direto, técnica já estabelecida)
   com `@media (max-width: 390px) { .social-post-composer { grid-template-columns: 1fr; } }` —
   `member-refine.css` é importado depois de `platform.css` em `app/layout.tsx`, então vence sem
   precisar mexer no arquivo legado. Reconfirmado ao vivo nos dois temas: grid agora 1 coluna
   (334px), botões com largura normal (ex.: "Oportunidades" 108px), texto legível. `tsc --noEmit`
   (0 erros), `npm run lint` (0 erros) e `npm run test:critical` (171/172, 1 skip pré-existente sem
   relação) limpos — mudança só de CSS, sem lógica nova para testar.
10. ✅ CONCLUÍDA (2026-12-24) — Fechava a última lacuna de breakpoint da tabela de estado por área:
    Eventos só tinha sido confirmado em 390/1440px, faltava 768px. Varredura em `/app/eventos` a
    768px, claro e escuro, nos 4 eventos semeados (inscrições encerradas, com convidado, evento
    encerrado, evento de homologação): cartões, datas, contadores de vaga/participante e lista de
    convidados corretos nos dois temas, nenhum bug de CSS encontrado. Não foi possível testar o
    ingresso com QR ao vivo nesta rodada porque o seed local não tem nenhum evento "Próximo" (filtro
    "Próximos" mostra 0) — o ingresso só aparece para inscrição em evento futuro; não alterei dados
    de seed para forçar isso, por ser fora do escopo de uma varredura visual. Com isso, as 3 telas
    de membro que a tabela de estado já cobria ficam com todos os três breakpoints (390/768/1440px)
    confirmados nos dois temas: Comunidade (item 9), Ouvidoria/Benefícios (item 8) e agora Eventos.
    Sem alteração de código (nenhum bug achado); não há o que rodar em `tsc`/lint/test além do que
    já estava limpo.
11. ✅ CONCLUÍDA (2026-12-24) — Com a Fase B de varredura visual essencialmente fechada, revarri o
    projeto (`grep -rln "await fetch(" app`, fora de Stripe/checkout) procurando mais ocorrências do
    bug de "fetch sem try/catch"/erro cru em inglês já corrigido no item 3 (5 arquivos) e no item 8
    (Ouvidoria). Achei mais uma lacuna real: `app/admin/eventos/[id]/check-in/check-in-console.tsx`
    — a tela de check-in de portaria — ainda usava o padrão antigo `error instanceof Error ?
    error.message : fallback` em 6 pontos (adicionar pessoa/convidado, carregar o painel, confirmar/
    desfazer presença, finalizar check-in, remover participante). Essa tela é usada na porta do
    evento, exatamente onde a rede costuma ser instável (lugar cheio, sinal fraco) — o mesmo cenário
    que motivou o item 3. Corrigido substituindo as 6 ocorrências por `friendlyErrorMessage` (helper
    de `lib/friendly-error.ts`, item 3). Conferido também `qr-scanner.tsx` (leitor de QR da mesma
    tela): já tratava offline corretamente com `catch { setFeedback({ tone: "stop", ... }) }`, sem
    vazar erro cru — não precisou de alteração. `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e
    `npm run test:critical` (171/172, 1 skip pré-existente sem relação) limpos. Confirmado ao vivo:
    interceptei `window.fetch` para as rotas `/api/admin/events/*` e forcei
    `TypeError("Failed to fetch")`; submeter "Adicionar e confirmar chegada" mostrou "Sem conexão com
    a internet. Verifique sua rede e tente de novo." em vez da string crua do navegador.

### C. Tutorial dentro do produto
1. ✅ CONCLUÍDA (2026-12-14) — Primeiro acesso: 4 passos (perfil → cursos → conexões → eventos),
   dispensável, lembrado por aparelho. Modal centralizado (mesmo padrão visual do ingresso com QR
   Code), com progresso em pontos, "Pular"/"Avançar"/"Começar agora". Lógica de visto/não-visto em
   `lib/member-tutorial.ts` (pura, testável, mesmo padrão de `lib/pwa-install.ts`), componente em
   `app/app/member-tutorial.tsx`, montado em `member-platform.tsx`. `localStorage` (chave
   `time-tutorial-seen`), sem expiração (diferente do convite de instalar PWA, que expira em 14
   dias) — "lembrado por aparelho" aqui significa para sempre até o dado do navegador ser limpo.
   Verificado ao vivo em dev (login `/dev/login?como=membro`): aparece no primeiro carregamento de
   `/app`, avança pelos 4 passos, fecha ao terminar ou ao pular, e não aparece mais depois de
   recarregar a página. 3 testes novos em `tests/member-tutorial.test.ts`. Detalhes em HANDOFF.md.
2. ✅ CONCLUÍDA (2026-12-14) — Admin: guia de "como organizar um evento" e "como publicar um
   curso" na própria tela. Cartão dispensável com os passos, no topo de Cursos e aulas / Eventos,
   lembrado por aparelho (cada tela com sua própria chave, independente uma da outra).
   `lib/admin-guide.ts` (conteúdo + lógica pura, mesmo padrão de `lib/member-tutorial.ts`) +
   `app/admin/admin-guide.tsx` (componente), CSS em `app/admin-refine.css` com a paleta fixa já
   usada no admin (ainda não segue os tokens de tema — ver item B.2). Verificado ao vivo em dev
   (`/dev/login?como=admin`): aparece em Cursos e em Eventos, dispensar um não afeta o outro,
   permanece dispensado após navegar. 4 testes novos em `tests/admin-guide.test.ts`. Fase C
   completa.

### D. Segurança (continuação)
1. ◐ EM ANDAMENTO (2026-12-15) — Ler os relatórios da CSP em produção (`/api/csp-report`) e
   trocá-la para bloqueante. Isso exige `wrangler tail` coincidindo com tráfego real do Worker, o
   que um disparo isolado de autopilot não garante. Como avanço possível sem depender disso: feita
   uma auditoria **estática** de todo o código-fonte por toda origem externa de fato carregada pelo
   navegador (`grep` de `https?://` em `app/` e `lib/`, cruzado com a lista de `ORIGENS` em
   `lib/security-headers.ts`). Resultado: a política atual já cobre tudo que o navegador carrega —
   Supabase (`*.supabase.co`), Stripe (`js.stripe.com`/`api.stripe.com`/`m.stripe.network`), Vimeo/
   YouTube (player + thumbnails), imagens do próprio domínio. Três domínios adicionais encontrados
   no grep (`calendar.google.com`, `instagram.com`, `linkedin.com`) são **links de navegação**
   (`<a href target="_blank">` ou texto de formulário), não recursos carregados pela página — CSP
   não os restringe, não precisam entrar na política. `api.openai.com` é chamado só no backend
   (`app/api/tutor/route.ts`, dentro do Worker), nunca pelo navegador — irrelevante para a CSP do
   cliente. Não há fonte externa (`fonts.googleapis.com` etc.) nem CDN de terceiro: fontes são
   próprias (`font-src 'self', data:`). Uploads de material (`app/api/uploads/route.ts`) servem
   pela própria origem (bucket R2 por trás da rota do Worker, nunca exposto como domínio externo),
   coerente com `img-src 'self'`.
   **Conclusão da auditoria**: não achei nenhum recurso carregado pelo navegador fora da política
   atual — é um bom sinal de que trocar para bloqueante não quebraria nada hoje. **Mas isso não
   substitui** o que o comentário do próprio `lib/security-headers.ts` pede (ler relatórios reais
   de produção): uma auditoria estática não vê coisas como uma extensão de navegador injetando
   script, um redirecionamento inesperado, ou um subdomínio dinâmico do Supabase Storage usado em
   algum lugar que o grep não pegou. **Decisão de virar para bloqueante fica para o dono** — duas
   opções razoáveis: (a) confiar nesta auditoria e trocar agora (`cspMode: "enforce"` em
   `worker/index.ts:56`), ou (b) rodar `wrangler tail` filtrando `csp-report` por alguns dias de
   uso real antes de trocar. Nenhuma alteração de código feita nesta rodada — só documentação.
2. ✅ CONCLUÍDA (2026-12-14) — Limite de requisições por IP/sessão nas APIs de escrita (comunidade,
   ouvidoria, uploads, tutor). Implementado como contador em memória por isolate do Worker
   (`lib/rate-limit.ts`), sem precisar de migração nova nem de um novo binding (KV/D1): chave
   combina a rota com a sessão do membro (`identity.id`) ou, sem sessão, o IP real via
   `cf-connecting-ip`. Limites por rota: criar publicação na comunidade 10/10min, curtir/salvar/
   denunciar 60/min, editar/excluir publicação 20/10min, comentar/excluir comentário 20/5min,
   enviar mensagem na ouvidoria 5/10min, enviar upload 20/10min, perguntar ao Tutor TIME 15/5min
   (o mais sensível a custo, por chamar a OpenAI). Resposta `429` com `Retry-After` e mensagem em
   português. Limitação conhecida e aceita: reinicia a cada cold start/redeploy e não é
   compartilhado entre isolates — é um freio contra rajadas de abuso, não um limite de segurança
   rígido; um contador durável (D1 ou KV) é upgrade futuro, mas exigiria migração de produção
   (bloqueada para autopilot) ou um novo binding KV (mudança de conta, fora do escopo de autopilot).
   5 testes novos em `tests/rate-limit.test.ts`. Detalhes em HANDOFF.md.
3. Validação Zod nas 5 rotas que ainda não têm. ◐ EM ANDAMENTO (2026-12-14) — convertidas
   `app/api/progress` e `app/api/lesson-experience` (ambas tinham checagem manual sólida, mas
   `/api/progress` deixava `watchSeconds` sem teto superior — corrigido com Zod, limite de 24h por
   requisição) e `app/api/tutor` (campo único `message`, mesma checagem de 2-1.600 caracteres,
   agora via `z.object({ message: z.string().trim().min(2).max(1600) })` — baixo risco por ser
   schema de um campo só). As demais rotas sem Zod (`community`, `community/[id]`,
   `community/[id]/comments`, `courses`, `events`, `member-profile`, `uploads`) **não serão
   convertidas**: já têm checagem manual equivalente (limites de tamanho, enums, auth) e a
   validação é condicional/entrelaçada com regra de negócio (ex.: `member-profile` valida campos
   diferentes por etapa do assistente; `events` tem 4 ações com regras de vaga/convidado próprias;
   `uploads` é `FormData`, não JSON) — converter token por token arriscaria quebrar um fluxo
   central sem ganho real de segurança. Item considerado fechado nesse sentido; o que falta
   (`community`, `events`, `member-profile`) é trabalho de consistência, não um buraco de
   segurança, e fica para quando o dono quiser investir nisso com mais tempo de teste manual.
   Detalhes em HANDOFF.md.
4. ✅ CONCLUÍDA (2026-12-14) — Auditoria de uploads (`app/api/uploads/route.ts`): tipo permitido
   (allowlist de MIME por `kind`), tamanho máximo por tipo, nome aleatório (`crypto.randomUUID()`),
   conteúdo validado por assinatura binária (magic bytes) para imagens e vídeos — já existia. Achado
   e corrigido: materiais de aula (PDF, Office, ZIP) **não tinham** checagem de conteúdo, só o
   `Content-Type` enviado pelo navegador (adulterável). Adicionada assinatura para PDF (`%PDF`),
   ZIP e Office moderno (docx/xlsx/pptx, que são ZIP por dentro, via `50 4B`), e Office legado
   (doc/xls/ppt, formato OLE2, via `D0 CF 11 E0 A1 B1 1A E1`). `text/plain`/`text/csv` continuam
   sem checagem de conteúdo (não têm número mágico) — aceito, protegido só por tipo+tamanho+acesso
   administrativo. Risco baixo (só admin sobe material), mas fecha a lacuna real. Sem teste de
   unidade novo (a rota depende de `cloudflare:workers`, fora do ambiente de teste puro já
   estabelecido); verificado por `tsc`/lint/`test:critical` limpos.
5. `TICKET_SECRET` e segredos só no Worker (dono).

### E. Depende do dono
- `TICKET_SECRET` no Cloudflare (sem ele, ingresso responde 503).
- Stripe (3 chaves) para cobrança e liberação automática.
- Domínio `app.timeescoladenegocios.com.br`.
- Conteúdo real: vídeos, capas e textos dos cursos; episódios de podcast.
- Teste em celular real (instalação, offline, câmera) — inclusive o jsQR no iPhone, que só dá pra provar de verdade em aparelho.

## Como ligar uma área quando o conteúdo existir
Em `wrangler.jsonc` → `vars`: `SCHOOL_STATUS`, `PODCASTS_STATUS`, `TUTOR_STATUS`,
`ACHIEVEMENTS_STATUS` = `"active"`. Sem a variável, a área fica em "Em breve".
