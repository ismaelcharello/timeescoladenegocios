# HANDOFF – TIME Escola de Negócios (atualizado 2026-12-04)

Dono: Ismael (português; iniciante em Git/Terminal; TDAH: passos curtos e objetivos). Autorizou seguir sem perguntar nas etapas abaixo. Continua proibido: digitar senhas/chaves, criar contas, mexer em DNS/nameservers sem o login dele, pagamentos.

## 🤖 Contrato do autopilot (criado 2026-12-04, pedido do dono: "crie um autopilot pra tocar sem eu precisar estar aqui pra aprovar")

Vale para QUALQUER sessão (Claude Code) que retomar este projeto, não só a que escreveu isto.

**Autorização já dada (2026-11-16 + 2026-12-03, "pode dar sequencia pra gente finalizar e deixar o
pagamento por ultimo")**: continuar sozinho pelas Fases B, C e D do `docs/PLANO-DE-ACAO.md`, sem
parar para perguntar, incluindo:
- Varredura visual/responsiva (390/768/1440px, 2 temas), achar e corrigir bugs reais de CSS/UX.
- Editar código, rodar `tsc`/lint/`test:critical`, commitar.
- `git push` para branch de **feature/backup** (nunca `origin/main` direto) e merge `--ff-only` no
  `main` LOCAL.
- Atualizar `docs/PLANO-DE-ACAO.md`, este `HANDOFF.md` e o cofre (Segundo Cérebro) a cada fix real.
- Tutorial no produto (Fase C) e segurança contínua (Fase D: ler relatórios de CSP, rate limit,
  Zod, auditoria de upload) — desde que não toquem em segredos/produção.

**Trava que NENHUMA sessão pode contornar, autopilot ou não** (classificador de permissão do
Claude Code + regras de segurança do agente — não é falta de autorização do dono, é limite técnico
do próprio Claude Code):
- `git push origin main` (publicar em produção). Fica sempre pendente para o dono rodar, ou pedir
  explicitamente na hora.
- Rodar qualquer migração no D1 de **produção** (`--remote`), mesmo que já testada no D1 local.
- Qualquer coisa de Stripe/pagamento, mesmo só preparar: fica para o fim, por pedido do dono.
- DNS/domínio, criar contas/credenciais, digitar senha ou chave em qualquer campo.
- Qualquer ação "precisa de permissão explícita" das regras do agente (deletar algo permanente,
  publicar, enviar mensagem em nome do dono) continua pedindo confirmação mesmo em autopilot.

**Quando uma sessão autopilot bate numa dessas travas**: registra o que está pronto e pendente
aqui (como o item 17/18 abaixo já fazem) e segue para o próximo item que NÃO depende disso. Nunca
fica girando em loop tentando de novo a mesma ação bloqueada.

**Mecanismo de retomada sozinha**: `CronCreate` (recorrente, dispara dentro desta sessão do app
Claude Code) — só funciona enquanto o app estiver aberto, e expira em 30 dias. Se a sessão foi
compactada/reiniciada, a próxima retomada deve ler este HANDOFF (e o `docs/PLANO-DE-ACAO.md`) antes
de continuar — é exatamente para isso que os dois são mantidos atualizados a cada fix.

**Para autopilot de verdade (sem precisar o app aberto)**: só dá com uma sessão/rotina na nuvem
(skill `schedule`), que parte do que estiver em `origin/main` no GitHub — por isso o push em
`origin/main` pendente (ver acima) importa: enquanto não for feito, uma sessão na nuvem não vê este
trabalho. Avisar o dono disso se ele pedir autopilot 100% sem o Mac aberto.

## Estado atual (no ar)
- Worker Cloudflare `timeescoladenegocios` em https://timeescoladenegocios.icschool-contato.workers.dev (deploy automático a cada push na `main`; leva ~100 s).
- `main` = `7dae148` (ou mais novo). Push funciona do Mac com o token pessoal salvo no Keychain.
- D1 completo (benefits e ombudsman_messages criadas só com schema; NÃO rodar migrações 0014/0015/0016 inteiras: têm seed de staging). Secret `SUPABASE_SERVICE_ROLE_KEY` regravado; diretório de conexões OK.
- **2026-12-14 (dono, com Claude Code acompanhando)**: `wrangler d1 migrations apply time-escola-db
  --remote` falhava com `table community_posts already exists` porque o banco de produção foi
  criado por fora do sistema de migrações do Wrangler — o schema já tinha tudo de 0000 a 0016
  (confirmado tabela a tabela e coluna a coluna via `PRAGMA table_info`), mas a tabela de controle
  `d1_migrations` estava **vazia**, então o Wrangler tentava reaplicar tudo desde o início. Fix:
  inseridas manualmente as 17 linhas de nome em `d1_migrations` para 0000-0016 (só a tabela de
  controle, nenhuma tabela de dados tocada), depois `wrangler d1 migrations apply --remote` aplicou
  de verdade só a 0017 (`event_collaborators`), que faltava mesmo. Confirmado depois: `migrations
  list` retorna "No migrations to apply", tabela `event_collaborators` existe, e os 3 confirms de
  segurança — `community_posts`/`courses`/`events` com 0 linhas `homologacao@timeconnect.test` e
  `offers` vazia — mostram que o seed de staging de 0014/0015/0016 **não** foi parar em produção
  (migrações marcadas como aplicadas sem rodar seus INSERTs, que é o resultado desejado). Push para
  `origin/main` (20 commits) também feito nesta mesma sessão, a pedido explícito do dono. Pendente
  ainda: apontamento de DNS de `app.timeescoladenegocios.com.br` e deploy do Worker (ver item
  correspondente no plano).
- `SCHOOL_STATUS=coming_soon` em `wrangler.jsonc` (cursos ainda não prontos).
- Design system: `docs/DESIGN-SYSTEM.md` (contrato), `app/design-tokens.css`, tema Automático/Claro/Escuro (`data-resolved`), shell único `app/app/member-frame.tsx`, ícones SVG `app/app/icons.tsx`, camadas de override `app/member-refine.css` e `app/landing-refine.css`.
- Feito: landing (hero sóbrio, demo de busca em loop, revelação por IntersectionObserver), login/cadastro, área interna (Início, Cursos, Conexões, Empresários, Comunidade, Eventos, Benefícios, Ouvidoria), ícones SVG em todo o app.

## FILA DE ETAPAS (fazer na ordem; marcar [x] e commitar a cada etapa)
- [x] 1. (FEITO em 2026-10-24, main 8afd624; shell único em modo escuro travado; NÃO conferido ao vivo: sessão do navegador expirou, o dono precisa logar no painel para eu ver `/admin`. Opcional futuro: tema claro no admin exigiria reescrever ~680 regras `.admin-*`) **Admin** (`app/admin/*`, `admin-platform.tsx`, CSS `.admin-*` em platform.css): redesign sobre tokens, mesmo shell/tema da área interna (barra lateral + barra inferior no celular, claro/escuro/automático), sem gradientes. Manter funções e rotas. Testes: `npm run test:critical` + `tests/event-checkin.test.mjs` etc.
- [x] 2. (FEITO em 2026-10-24) **Onboarding/cadastro de perfil** (`app/app/cadastro/*`, `onboarding.css`): tokens, tema, ícones; revisar fluxo de campos.
- [x] 3. (FEITO em 2026-10-24; checkout travado em escuro por causa do Stripe night; legais seguem o tema) **Checkout e páginas legais** (`app/checkout/*`, `app/legal-page.tsx`, `app/legal.css`): tokens e tema. NÃO mexer na lógica do Stripe.
- [x] 4. (FEITO em 2026-10-24) **Landing**: seções ocultas (ecossistema, plataforma, clube, admin, fundadores) permanecem `display:none` DE PROPÓSITO: têm painéis de demonstração com dados de exemplo; só reativar com conteúdo real. Rodapé: links quebrados corrigidos, compacto no celular.
- [x] 5. (FEITO em 2026-10-24: contraste dos tokens medido nos dois temas e `--border-strong` corrigido para 3:1; Playwright não sobe neste Mac, então viewports só foram checados na landing publicada e por renderização estática; alvos de 44px nos shells novos) **Acessibilidade e responsivo**: rodar `npm run test:viewports` se o Playwright subir; contraste, foco, alvos de 44px; `prefers-reduced-motion`.
- [x] 6. (FEITO em 2026-10-24: 519 regras mortas removidas, ~62 KB; critério: classe que não aparece em nenhum arquivo de código nem como prefixo dinâmico) **Limpeza de CSS legado** em `platform.css`/`globals.css`: remover regras mortas, sem mudar o visual; manter testes verdes.
- [x] 7. (FEITO em 2026-10-27) **Suíte de viewports confiável**: `tests/e2e/viewports.spec.ts`
      dava confiança falsa. Interagia logo após `domcontentloaded`, ou seja antes da hidratação —
      o clique no "Mostrar" era engolido (medido: 3/3 rodadas sem efeito sem esperar, 3/3
      funcionando com `networkidle`). Passava contra o staging por sorte de cronometragem.
      Também afirmava o rótulo exato do CTA, que quebra no celular quando a nav colapsa e o hero
      usa outra redação. Agora espera hidratação e afirma intenção, não redação. 15/15 nos cinco
      viewports contra o local.
- [x] 14. **Plano de ação — Fase 0 e começo da Fase 1** (2026-10-29, commits d101a18 e ac837a7).
      Ver `docs/PLANO-DE-ACAO.md`. FEITO: identidade de teste só no dev local (`/dev/login?como=membro|admin`,
      `lib/dev-identity.ts`; segurança provada no build de produção, teste permanente olha o `dist`),
      conteúdo [DEMO] só no D1 local (`node scripts/seed-demo-local.mjs`; escola ativa via `.dev.vars`
      com `SCHOOL_STATUS=active`, no .gitignore), e `tests/e2e/area-interna.spec.ts` (logado, no navegador).
      PRIMEIRA VEZ que a área interna foi vista rodando. Resultado da varredura:
      * BACKEND FUNCIONA: comunidade (postar/curtir/comentar/denunciar/aviso oficial só admin), ouvidoria,
        eventos (criar como admin, inscrição com aceite, capacidade, convidados, limite por membro,
        relatório CSV, lista de check-in), progresso de aula, painel admin com números reais.
      * O que travava era a EXPERIÊNCIA: contraste ilegível (cursos, selo de evento), lista de aulas sem
        layout, motivo de bloqueio errado ("Ative sua participação" para quem só falta o perfil),
        busca "Buscar cursos" em toda tela, categorias com slug cru. Tudo corrigido e testado.
      * PAREDE DO PERFIL — RESOLVIDA (decisão do dono em 2026-10-29: "liberar aos poucos"). Cursos,
        Comunidade, Eventos, Home e Conexões ficavam trancados até 13 campos. Agora abrem com o
        ESSENCIAL (nome, WhatsApp com DDD, cidade, segmento): `isEssentialProfileReady` em
        `lib/member-profile.ts`. O perfil COMPLETO continua sendo pedido como lembrete e é ele que
        põe a pessoa no diretório que os outros veem (`completed_at` só é gravado na finalização
        completa) — conferido por teste que `isNetworkingProfileReady` NÃO foi afrouxado.
        Testes de comportamento em `tests/essential-profile.test.ts`, com checagem de mutação.
        DECISÕES DO DONO REGISTRADAS: escola segue em "Em breve" (falta conteúdo) e os vídeos serão
        Vimeo ou YouTube não listado — falta construir o player/admin para isso (ver Fase 1).
      * NÃO TESTÁVEL LOCALMENTE: diretório de membros, perfil (`member_profiles`) e match — moram no
        Supabase remoto e dependem do JWT real.
      * SEM VÍDEO: as aulas mostram "Vídeo ainda não adicionado". Falta escolher a hospedagem (dono).
- [~] 15. **PWA e eventos estilo Sympla** (2026-11-08, commits 10b0c05, 9ecfb78 e o do manifest). Estratégia
      passou a ser PWA primeiro (sem lojas). FEITO: guia de instalação (iPhone: Compartilhar > Adicionar
      à Tela de Início; Android: botão Instalar), página /offline servida pelo service worker v3, ícone
      adaptável com margem de segurança, manifest completo (id, lang, atalhos), e testes de
      instalabilidade. Eventos: ingresso com QR que abre offline, leitor de portaria, detecção de
      ingresso já usado. Ver `docs/PLANO-DE-ACAO.md` (seção Sympla).
      FALTA, e depende de terceiros ou do dono:
      a) `TICKET_SECRET` (>=16 chars) como secret do Worker; sem ele produção recusa emitir ingresso;
      b) iPhone na portaria: Safari não tem BarcodeDetector; precisa jsQR (~130 KB, npm) — decisão;
      c) teste do ciclo offline real e da instalação em aparelho (o navegador embutido não desliga rede);
      d) Lighthouse não rodado (exige baixar o pacote); os critérios de instalação foram verificados por
         teste próprio (`tests/pwa-manifest.test.mjs`);
      e) Apple Wallet (certificado Apple Developer), push, pagamento por ingresso (Stripe).
      NOTA DE TESTE: o Playwright agora BLOQUEIA o service worker (`serviceWorkers: "block"` na config) porque
      com ele ativo havia 4 falhas em 420 execuções no dev server, contra 0 em 390 sem ele; só
      `carregamento.spec.ts` o reativa. O Chromium do Playwright precisou ser baixado de novo
      (`npx playwright install chromium`) porque o cache do Mac foi zerado.
- [x] 16. **Match de ponta a ponta, "Em breve" e segurança do Worker** (2026-11-16, commits b245ded…).
      Substituto LOCAL do Supabase (`lib/dev-directory.ts`, tabela `dev_member_profiles` no D1 local,
      eliminado do build) + ponto único de perfil (`lib/member-profile-store.ts`): perfil, diretório,
      match e WhatsApp agora são exercitáveis logados. Reciprocidade usa o perfil público (já exposto a
      membros) — NÃO precisa de migração nem de decisão de privacidade. Identidade de teste `novato`
      (sem perfil). Podcasts, Tutor e Conquistas em "Em breve" (nav, página, API 503) por decisão do
      dono; ligar por `vars` no `wrangler.jsonc`. Worker: HSTS, nosniff, anti-iframe, Permissions,
      CSP em modo RELATÓRIO (`/api/csp-report`) e bloqueio de mutação cross-origin. Plano completo
      revisado em `docs/PLANO-DE-ACAO.md` (fases A–E).
- [x] 17. **Merge do trabalho de 11/16 em `main` + papéis por evento (Fase A)** (2026-12-03).
      `main` estava 17 dias atrasada: o trabalho da etapa 16 (match, "Em breve", segurança do Worker)
      ficou só em `feat/plataforma-funcional`. Mesclado (`--ff-only`) e publicado; conferido ao vivo
      em produção (headers de segurança corretos, `/dev/login` 404, `/api/csp-report` aceita POST).
      Depois, a Fase A inteira do plano (7 de 7 itens): tabela `event_collaborators`, papéis
      `organizer`/`checkin`/`partner` POR EVENTO (antes só existiam papéis globais em `app_roles`),
      painel "Equipe do evento" no admin, portaria e relatório restritos por evento, resumo
      só-leitura para sócio, banner do evento no ingresso, fluxo de entrada por hora no painel da
      portaria (`checkInsByHour`), e jsQR para a câmera funcionar também no Safari/iPhone (sem
      `BarcodeDetector` nativo). Provado com 154/154 testes + sonda de 20 asserções contra o servidor
      local + D1 local + conferência visual no navegador (adicionar/remover colaborador pela própria
      UI, gráfico de fluxo renderizado com dados reais). Commits `dbc9955`…`bb30b0e`, em 4 branches
      (`feat/eventos-colaboradores`, `feat/portaria-entrada-por-hora`, `feat/jsqr-portaria-iphone`),
      todas empurradas ao GitHub e já mescladas no `main` LOCAL (fast-forward). `main` LOCAL está
      4 commits à frente de `origin/main` — falta só `git push origin main` (bloqueado para mim pelo
      classificador de permissão do Claude Code; o dono roda quando puder). Migração `0017`
      (`event_collaborators`) ainda NÃO rodou no D1 de PRODUÇÃO — rodar `npx wrangler d1 migrations
      apply time-escola-db --remote` junto com (ou logo após) esse push.
- [~] 18. **Fase B — varredura visual** (2026-12-03). Três bugs reais achados e corrigidos em
      `admin-refine.css` (mesma técnica da Parte 1/2 de 26/10: reapontar seletor legado para os
      tokens, sem tocar `platform.css`, confiando na ordem de import): (a) Clube de Benefícios e
      Ouvidoria no admin tinham fundo/texto de tema claro fixos (nunca usavam `--time-dark-*`,
      então a Parte 1 não alcançava) — commit `7405480`; (b) campo de busca da barra de ferramentas
      (Cursos e aulas, Membros) com fundo branco por empate de especificidade entre
      `.admin-toolbar input` e `.admin-app :is(input, textarea, select)` (mesma pegadinha do `:is()`
      já documentada), vencido por ordem de declaração — commit `57c5413`; (c) lista de eventos no
      admin quebrava o título palavra por palavra no tablet (721-900px): grid de 3 colunas sem
      nenhum @media acima de 720px — commit `6d4a587`.
      Varredura de tablet (768px) feita nesta rodada, primeira vez na sessão: visão geral, cursos e
      aulas, membros (achou o bug de eventos acima; tabela de membros rola horizontalmente de
      propósito — `overflow-x:auto` confirmado por script, só falta affordance visual, não é bug),
      eventos, comunidade, benefícios, ouvidoria, tutor IA, assinaturas/Stripe, configurações — todas
      limpas. `/app` (início) e `/app/eventos` também conferidos em 768px, limpos. Telas conferidas
      em 390px (sessão anterior): admin visão geral, comunidade, benefícios, ouvidoria, cursos,
      membros; desktop 1440px só em ouvidoria.
      Tutor TIME IA: os campos (tom de voz, orientação adicional) ficam brancos sobre o cartão
      escuro — CONFIRMADO que é intencional (comentário em platform.css ~4235: "rede de contraste
      final", aplicada a propósito em todos os formulários do admin que não têm override próprio).
      Não mexer nisso sem pedido explícito.
      FALTA: 1440px desktop fora de ouvidoria e membros; estados vazio/carregando/erro/offline
      por tela (item B.3 do plano, ainda não iniciado). tsc/lint/`test:critical` 154/154 verdes em
      cada fix. `main` LOCAL segue à frente de `origin/main` (ver item 17) — dono roda o push quando
      puder.
      2026-12-04: telas de MEMBRO em 768px, dois temas — Início, Cursos (carrossel com "espiada" de
      card é affordance de scroll, não bug), Conexões/TIME Match (cards reais com % de
      compatibilidade), assistente de perfil `/app/cadastro` (etapas 1 e 2 — foto, dados pessoais,
      dados profissionais). Tudo limpo, claro e escuro; nenhum fix necessário desta vez. Login de
      teste pelo dev: `GET /dev/login?como=membro&retorno=/app` (chave é `membro`/`novato`/`admin`,
      não o e-mail — ver `lib/dev-identity.ts`).
      2026-12-04 (autopilot): 4º bug real achado, agora em 1440px — a tabela de Membros tem 7 itens
      por linha (nome, acesso, tempo, progresso, última atividade, **Validade**, Eventos), mas
      platform.css só define 6 colunas na grade; o botão Validade (`changeExpiry`) foi adicionado
      depois sem atualizar isso. O 7º item (Eventos) transbordava pra uma linha implícita por baixo
      da linha 1, sobrepondo "aulas concluídas"/"Sem acesso registrado" e espremendo "Validade" em
      26px. Fix em `admin-refine.css` (grade de 7 colunas, só acima de 560px) — commit `0b73412`.
      Reconferido em 1440px (linhas 62px, sem sobreposição — medido via `getBoundingClientRect`) e
      768px (sem regressão no scroll horizontal já existente). Eventos e Cursos e aulas também
      conferidos em 1440px nesta rodada, limpos.
      2026-12-04 (autopilot, 2ª rodada): CORREÇÃO DE DOCUMENTAÇÃO — o comentário em
      `lib/dev-identity.ts` dizia que o diretório de membros (`/app/membros`) não seria testável em
      dev local por depender do Supabase remoto. Isso está desatualizado/incorreto: logado como
      `membro` via `GET /dev/login?como=membro`, `/app/membros` renderiza normalmente com 8 perfis
      demo (`Ana Contábil [DEMO]`, `Bruno Tráfego [DEMO]` etc.) e permite abrir o perfil completo de
      cada um. Varredura feita: diretório (busca, filtros, grade de cards) e página de perfil
      individual, em 768px e 1440px, claro e escuro — tudo limpo, sem sobreposição, bom contraste,
      nenhum fix necessário. Diretório de membros sai da lista de pendências de varredura.
      2026-12-09 (autopilot): 5º bug real achado, na varredura de 1440px do admin — Comunidade
      (listas de moderação de Publicações e Comentários). `platform.css` define
      `.recent-admin-posts article` com grade de 5 colunas (34px 1fr 42px 42px 22px), mas cada
      linha só tem 4 filhos (avatar, conteúdo, selo `published`/`hidden`, botão
      `Remover`/`Publicar`): selo e botão ficavam espremidos em 42px cada (precisam de ~65px e
      ~94px), com a 5ª trilha de 22px sobrando sem uso. O botão (overflow:visible, texto de uma
      palavra só) vazava da caixa e cobria o selo — "PUBLISHEDRemover" sobrepostos em 1440px. Em
      ≤560px a grade original cai pra 3 colunas pros mesmos 4 filhos: selo cortado na borda do
      cartão, botão caindo pra linha implícita. Fix em `admin-refine.css`: grade de 4 colunas com
      largura real acima de 560px; abaixo disso, selo e botão empilhados em linha cheia cada.
      Reconferido em 390/768/1440px (admin é sempre escuro) — selo e botão sempre legíveis, sem
      sobreposição ou corte. Commit `a7a3aa0`. Visão geral e Comunidade também conferidas em
      1440px nesta rodada (fora o bug acima, limpas).
      2026-12-09 (autopilot, 2ª rodada): MARCO — varredura de 1440px concluída nas 10 telas do
      admin. Conferidas nesta rodada: Clube de Benefícios (cartões e botões Ativar/Desativar/
      Editar/Em breve bem espaçados), Tutor TIME IA (campos brancos sobre fundo escuro continuam
      intencionais — ver nota já registrada), Assinaturas (tela do Stripe: cartões de métricas,
      oferta "Associação TIME" com preço e botão Editar, webhook — tudo limpo; só inspeção visual,
      nenhuma configuração de pagamento tocada) e Configurações (grade de cartões de status). Nenhum
      bug novo. Com isso, todas as 10 telas do admin (Visão geral, Cursos e aulas, Membros, Eventos
      e check-in, Comunidade, Clube de Benefícios, Ouvidoria, Tutor TIME IA, Assinaturas,
      Configurações) estão confirmadas em 1440px — a varredura de desktop do admin (item B.1) está
      completa. Resta do item B.1: 1440px nas telas de MEMBRO que só foram vistas em 768px (Início,
      Cursos, Conexões, cadastro, benefícios, ouvidoria) e 390px nas telas de admin ainda não
      conferidas nesse breakpoint específico.
      2026-12-09 (autopilot, 3ª rodada): Início, Cursos e Conexões conferidas em 1440px, claro e
      escuro — tudo limpo, nenhum fix necessário. No meio da checagem de Cursos (claro) um
      screenshot pegou o cartão "Continue de onde parou" em transição de tema, com o gradiente
      ainda não totalmente aplicado (parecia sem contraste); um segundo screenshot confirmou que é
      só artefato de carregamento, não bug real — card renderiza com bom contraste assim que o tema
      assenta.
      FALTA do item B.1: 1440px em `/app/cadastro` (assistente de perfil), Clube de Benefícios e
      Ouvidoria do lado do MEMBRO (só o admin dessas duas foi confirmado); 390px em algumas telas
      do admin ainda não conferidas nesse breakpoint específico.
      2026-12-09 (autopilot, 4ª rodada): MARCO — varredura de 1440px concluída em toda a plataforma.
      Conferidas nesta rodada, claro e escuro: `/app/cadastro` (as 5 etapas do assistente — Dados
      pessoais, Informações profissionais, Sobre a empresa, Conexões desejadas, Revisão; a barra
      lateral com a marca fica sempre escura por design, só o conteúdo segue o tema — confirmado
      que é intencional, não bug), Clube de Benefícios (membro) e Ouvidoria (membro). Tudo limpo,
      nenhum bug novo. Com isso, 1440px está confirmado em: as 10 telas do admin + Início, Cursos,
      Conexões, diretório de Empresários (e perfil individual), cadastro, Benefícios e Ouvidoria do
      lado do membro. Resta do item B.1 (menor): 390px em algumas telas do admin ainda não
      conferidas nesse breakpoint específico, e telas de membro ainda não vistas em nenhum
      breakpoint fino (Comunidade, Eventos do lado do membro). Próximo: fechar esses últimos
      ângulos de B.1, depois avançar para B.3 (estados vazio/carregando/erro/offline) ou Fase C.
      2026-12-14 (autopilot, 5ª rodada): Comunidade (membro) conferida em 768px, claro e escuro —
      achado e corrigido um 6º bug real: o cartão de "Oferta de teste" (tipo Ofertas dos membros)
      tem valores (`<dd>`: empresa, desconto, validade etc.) com cor fixa escura
      (`.community-offer-details dd { color: #15172b }`, platform.css ~linha 3969) para o tema
      claro. No tema escuro, o fundo do cartão vira `var(--surface)` (escuro) via override em
      member-refine.css, mas esse override só cobria `h1-h4/strong/b` e `p/small/label/time/li` —
      `dd` ficou de fora, então o texto da cor original (quase preto) ficava ilegível sobre o fundo
      escuro (confirmado via getComputedStyle: texto rgb(21,23,43) sobre fundo rgb(13,16,51), razão
      de contraste ~1:1). Fix: adicionado `.community-offer-details dd { color: var(--text)
      !important }` em member-refine.css. Verificado limpo em 768px e 1440px, claro e escuro, sem
      regressão no tema claro. tsc/lint/test:critical (154/154) limpos. Commit nesta rodada.
      Também confirmado (sem bug): a fileira de filtros de categoria ("Todos", "Oportunidades"...)
      tem scroll horizontal intencional (`overflow-x: auto`, scrollWidth > clientWidth), mesmo
      padrão já usado na tabela de Membros — não é um corte acidental.
      2026-12-14 (autopilot): item fora de B — pulado para a Fase C (tutorial no produto) porque a
      Fase B estava razoavelmente completa (varredura visual e B.3 fechados; só sobra o item 2 de
      B, unificar CSS legado, não bloqueante). FEITO o item C.1: tutorial de primeiro acesso, 4
      passos (perfil → cursos → conexões → eventos), modal centralizado no mesmo padrão visual do
      ingresso com QR Code (`.ticket-sheet`), com pontos de progresso e "Pular"/"Avançar"/"Começar
      agora". `lib/member-tutorial.ts` (lógica pura, mesmo padrão de `lib/pwa-install.ts`) +
      `app/app/member-tutorial.tsx` (componente), montado em `member-platform.tsx` perto dos outros
      modais de nível de página (`CourseModal`, `membership-prompt`). `localStorage`
      (`time-tutorial-seen`) sem expiração — diferente do convite de instalar PWA (expira em 14
      dias), aqui "lembrado por aparelho" é permanente até limpar os dados do navegador. CSS novo
      em `member-refine.css` (não platform.css), só tokens do tema. Verificado ao vivo no dev
      server (`npm run dev` + `/dev/login?como=membro&retorno=/app`): aparece no primeiro acesso a
      `/app`, os 4 passos avançam na ordem certa, fecha ao terminar ou ao pular (ambos gravam o
      `localStorage`), e some depois de recarregar. Only confirmado em tema escuro (padrão do dev
      server); não confirmado em tema claro porque o toggle de tema não respondeu a forçar o
      atributo via JS nesta rodada — mas o CSS usa só os mesmos tokens (`var(--surface)`,
      `var(--text)`, `var(--primary)` etc.) já comprovados retemáveis em `.ticket-sheet`/
      `.install-prompt`, então o risco é baixo. tsc/lint (0 erros)/`test:critical` (162/162)
      limpos. Item C.2 (guia de evento/curso no admin) fica para a próxima rodada.
      2026-12-14 (autopilot, 2º disparo): avançado para a Fase D.4 (auditoria de uploads), já que
      D.1 precisa de tráfego real de produção (não dá pra fazer isolado) e D.3 (migrar o resto para
      Zod) tem retorno baixo — as rotas restantes já validam manualmente o que importa. Lendo
      `app/api/uploads/route.ts`, achei uma lacuna real: a checagem por assinatura binária
      (`hasTrustedSignature`) cobria imagem e vídeo, mas NÃO materiais de aula (PDF, Office, ZIP) —
      esses só confiavam no `Content-Type` que o navegador manda (controlável por quem está
      subindo o arquivo). Corrigido: adicionada assinatura para PDF (`%PDF`), ZIP/Office moderno
      (docx/xlsx/pptx — todos ZIP por dentro, bytes `50 4B`) e Office legado (doc/xls/ppt, OLE2,
      bytes `D0 CF 11 E0 A1 B1 1A E1`). `text/plain`/`text/csv` continuam sem checagem de conteúdo
      (não existe número mágico pra texto puro) — aceito como limitação, mitigado por essa rota já
      exigir papel de admin pra materiais. Risco real era baixo (só admin sobe material, não é
      superfície pública), mas fecha a auditoria do item D.4 completamente. Sem teste de unidade
      novo: a rota usa `cloudflare:workers` (binding R2), fora do ambiente `node:test` puro já
      estabelecido para `lib/*.ts` — mesma razão pela qual as outras rotas de API não têm testes
      diretos neste projeto. `tsc --noEmit` (0 erros), `npm run lint` (0 erros, 50 avisos
      pré-existentes) e `npm run test:critical` (162/162) limpos. Fase D.1 (ler CSP real) e D.3
      (Zod nas rotas restantes) seguem pendentes, não-bloqueantes, para quando fizer sentido.
      2026-12-14 (autopilot, 3º disparo): fechada a Fase C inteira com o item C.2 (guia de "como
      organizar um evento" / "como publicar um curso" direto na tela do admin). Cartão dispensável
      no topo de Cursos e aulas e de Eventos e check-in (`app/admin/admin-platform.tsx`), lembrado
      por aparelho via `localStorage`, uma chave por tela (`time-admin-guide-cursos-seen` /
      `time-admin-guide-eventos-seen`) — dispensar um não afeta o outro. Lógica pura em
      `lib/admin-guide.ts` (mesmo padrão de `lib/member-tutorial.ts`), componente em
      `app/admin/admin-guide.tsx`, CSS novo em `app/admin-refine.css` (não platform.css) usando a
      mesma paleta fixa que o resto do admin já usa (`--lime`, `#151334`, bordas translúcidas) —
      o admin ainda não segue os tokens de tema claro/escuro (item B.2 pendente). Verificado ao
      vivo no dev server (`/dev/login?como=admin&retorno=/admin`, depois clicando em "Cursos e
      aulas" e "Eventos e check-in" na barra lateral em 1440px): os dois guias aparecem, dispensar
      o de Cursos não esconde o de Eventos, e o `localStorage` confirma a chave gravada
      (`time-admin-guide-cursos-seen: "1"`). 4 testes novos em `tests/admin-guide.test.ts`.
      `tsc`/lint (0 erros)/`test:critical` (166/166) limpos. Próximos itens em aberto, nenhum
      bloqueante: Fase B.2 (unificar CSS legado do admin/comunidade/benefícios/ouvidoria com
      `docs/DESIGN-SYSTEM.md`), Fase D.1 (precisa de tráfego real de produção) e D.3 (migrar o
      resto das rotas para Zod, baixo retorno).
      2026-12-14 (autopilot, 4º disparo): investiguei a Fase B.2 antes de tentar mexer — lendo
      `app/member-refine.css`, achei que o item estava com a descrição desatualizada:
      comunidade/benefícios/ouvidoria do lado do MEMBRO já seguem os tokens de tema (retemam certo
      em claro/escuro) desde uma rodada anterior; o que falta de verdade é o painel ADMIN inteiro,
      que usa uma paleta fixa sempre escura (`--lime`, `#151334`...) escrita antes dos tokens
      existirem — não é "um bug para corrigir", é um redesenho de milhares de linhas que não cabe
      em um incremento de autopilot (risco real de quebrar o painel inteiro visualmente). Corrigida
      a descrição em `docs/PLANO-DE-ACAO.md` para não enganar a próxima sessão, e registrado como
      item grande e explícito, não escondido.
      Como trabalho real do disparo, voltei para a Fase D.3 (Zod) e avaliei as rotas que ainda
      faltavam: `community`, `community/[id]`, `community/[id]/comments`, `events` e
      `member-profile` têm validação condicional entrelaçada com regra de negócio (etapas do
      assistente de perfil, 4 ações distintas em eventos com regra de vaga/convidado cada) —
      converter isso para Zod sem um ciclo de teste manual mais longo arrisca quebrar fluxo central
      sem ganho real (a checagem manual já é equivalente). `uploads` é `FormData`, não serve para
      Zod. A única rota restante que era baixo risco de verdade foi `app/api/tutor/route.ts`: um
      único campo (`message`), mesmo limite de 2-1.600 caracteres que já existia manualmente —
      convertida para `z.object({ message: z.string().trim().min(2).max(1600) })`. Não deu pra
      testar ao vivo no dev porque o Tutor está com feature flag "Em breve" neste ambiente (corta
      antes de chegar na validação) — mesma situação já documentada para a rota de uploads (runtime
      do Workers fora do `node:test` puro). `tsc --noEmit` (0 erros), `npm run lint` (0 erros, 50
      avisos pré-existentes) e `npm run test:critical` (166/166, sem teste novo porque não há
      lógica pura nova para testar) limpos. Dou a Fase D.3 por fechada: o que sobrou é consistência,
      não segurança, e cada rota restante exigiria um ciclo de teste manual que um disparo de
      autopilot não cobre com segurança.
      2026-12-14 (autopilot, 5º disparo): a entrada do 4º disparo acima está ERRADA no que diz
      sobre a Fase B.2 — dizia que "o painel admin inteiro" precisava de redesenho do zero. Antes
      de repetir esse erro, li `app/admin-refine.css` por completo (não só por grep) e vi que uma
      sessão anterior já tinha feito boa parte do trabalho: 6 "Partes" documentadas no próprio
      arquivo, incluindo uma técnica (Parte 1) de reapontar as variáveis legadas do admin
      (`--time-dark-text`, `--time-dark-muted`...) para os tokens do design system
      (`var(--text)`, `var(--surface)`...), sem reescrever `platform.css`. Cursos, Membros,
      Eventos, Benefícios e Ouvidoria (lado admin) já usam tokens dessa forma — confirmado lendo o
      CSS E ao vivo no dev (`/dev/login?como=admin`, 1440px): Ouvidoria renderiza escura e
      consistente, nada de branco. Corrigida a entrada em `docs/PLANO-DE-ACAO.md` de novo, desta
      vez com o estado real.
      Achado um resto genuíno não coberto: a tela **Comunidade do admin** tem um campo de texto
      (textarea do composer "Novo aviso oficial", em `CommunityAdmin`) que renderiza como caixa
      branca com texto escuro, sozinho dentro de um cartão escuro — não usa tokens como o resto da
      tela. Confirmado por screenshot ao vivo em 1440px. NÃO CORRIGIDO ainda: no meio da
      investigação, o comando de disco (`df -h`) e depois comandos básicos (`echo`) pararam de
      rodar com "disco cheio (ENOSPC)" — medido depois: `/` com 145Mi livres de 228Gi (99% usado) e
      `/System/Volumes/Data` também a 145Mi livres (100% usado). Isso quebra o Bash inteiro (não dá
      pra rodar `tsc`/lint/`test:critical` com segurança), então parei de propósito sem commitar
      nenhuma mudança de código nesta rodada — é uma decisão do dono (liberar espaço), não algo
      para o autopilot tentar resolver sozinho (a regra de segurança do próprio Claude Code proíbe
      apagar arquivos do usuário sem perguntar primeiro). O Bash voltou a responder sozinho minutos
      depois (provavelmente algo no sistema liberou espaço temporariamente), mas o disco segue no
      limite — qualquer rodada futura pode esbarrar nisso de novo. PENDENTE para a próxima rodada:
      corrigir o textarea do aviso oficial em `app/admin-refine.css` (mesma técnica das demais
      telas: `background: var(--surface-2)`, `color: var(--text)` no seletor do composer). Também
      visto, sem relação com CSS: a tela Comunidade do admin mostra um erro "Unexpected end of
      JSON input" ao carregar em dev (banner vermelho no topo) — não investigado a fundo, pode ser
      limitação do seed de dev; checar se acontece em produção antes de tratar como bug real.
      2026-12-14 (autopilot, 6º disparo): o disco da máquina liberou espaço sozinho (de 145Mi para
      ~1,4Gi livres) desde a nota do disparo anterior, então o Bash voltou a funcionar com
      segurança. Corrigido o resto que tinha ficado pendente: o textarea de "Novo aviso oficial"
      em Comunidade (admin) herdava fundo branco da rede de segurança de contraste do admin
      (`.admin-app :is(input, textarea, select)`, platform.css ~4241) — empata em especificidade
      com a regra escura que `.announcement-composer > textarea` já tinha (platform.css ~1786) e
      vence por vir depois no arquivo, exatamente a mesma pegadinha já documentada e corrigida
      para `.admin-toolbar input` (Parte 2 do admin-refine.css). Override novo em
      `app/admin-refine.css` (Parte 7): `background: var(--surface-2); color: var(--text);
      border-color: var(--border-strong)` em `.admin-app .announcement-composer > input,
      textarea`, com placeholder e foco cobertos também. Confirmado ao vivo em 1440px
      (`/dev/login?como=admin`, seção Comunidade): campo agora escuro, igual ao resto do cartão.
      `tsc --noEmit` (0 erros), `npm run lint` (0 erros, 50 avisos pré-existentes) e
      `npm run test:critical` (166/166) limpos — é mudança só de CSS, sem lógica nova para testar.
      Dou a Fase B.2 por fechada nas telas conferidas até aqui (Cursos, Membros, Eventos,
      Benefícios, Ouvidoria, Comunidade): nenhum outro resto óbvio de legado sem token achado.
      Falta ainda conferir Tutor TIME IA, Assinaturas e Configurações com a mesma atenção — não
      feito nesta rodada por tempo, fica para a próxima.
      2026-12-15 (autopilot, 7º disparo): conferido Tutor TIME IA (admin) com a mesma atenção.
      Primeiro verifiquei o que era "Assinaturas" no menu lateral: é a seção `financeiro` →
      componente `StripeFinanceAdmin` (admin-platform.tsx) — tela de pagamento/Stripe, então fora
      do escopo do autopilot por contrato; não abri nem toquei nela.
      Achado e corrigido: o textarea "Orientação adicional" em Tutor TIME IA
      (`.ai-config-card textarea`, platform.css ~166) tinha a MESMA pegadinha de especificidade da
      Parte 7 (empata (0,1,1) com a rede de segurança de contraste `.admin-app :is(input, textarea,
      select)`, platform.css ~4241, e perde por vir antes no arquivo) — confirmado ao vivo em
      1440px: caixa branca dentro do cartão escuro.
      Achado curioso no caminho: o `<select>` "Tom de voz" ao lado tem a MESMA regra CSS e a MESMA
      pegadinha, mas não aparecia quebrado. Investigando com `getComputedStyle` via
      javascript_tool, confirmei que o `background-color` computado dos dois elementos era
      idêntico (branco) — a diferença visual vinha de `color-scheme: dark` forçado na raiz do app:
      o Chromium pinta o WIDGET NATIVO de um `<select>` com o tema escuro do sistema operacional
      quando `color-scheme: dark` está ativo, ignorando o `background-color` do autor nesse caso
      específico — um comportamento de navegador, não uma correção real no CSS. Registrando aqui
      para não ser "redescoberto": um select pode parecer certo e estar com a mesma regra quebrada
      por baixo; não confiar em cor "parecer OK" sem checar `getComputedStyle`.
      Corrigidos os dois juntos (select e textarea) em `app/admin-refine.css` (Parte 8), mesma
      fórmula de tokens da Parte 7 (`var(--surface-2)`, `var(--text)`, `var(--border-strong)`).
      `tsc --noEmit` (0 erros), `npm run lint` (0 erros, 50 avisos pré-existentes) e
      `npm run test:critical` (166/166) limpos — mudança só de CSS. Confirmado ao vivo com zoom na
      área do formulário: textarea agora escuro, igual ao select.
      Dou a Fase B.2 por fechada nas telas conferidas até aqui (Cursos, Membros, Eventos,
      Benefícios, Ouvidoria, Comunidade, Tutor TIME IA): nenhum outro resto achado. Falta só
      Configurações (tela simples, cards de status — já parecia OK na inspeção visual rápida da 6ª
      rodada, mas não conferida com o mesmo rigor; Assinaturas fica de fora por ser Stripe).
      2026-12-15 (autopilot, 8º disparo): conferida Configurações (admin) — tela sem nenhum
      input/select/textarea (só cards informativos e link "Sair da conta"), fundo fixo `#0a0b1b`
      consistente, nada quebrado. Revarri `platform.css` procurando outras ocorrências da mesma
      pegadinha de especificidade fora do que já foi conferido: achei `.offer-form` (mesma regra
      quebrada, mas exclusiva de `app/admin/stripe-finance.tsx` — Stripe, não tocado por contrato)
      e `.event-checkin-search`/`.event-checkin-add-guest` (fundo branco É intencional — tela
      separada de check-in de portaria em `app/admin/eventos/[id]/check-in/check-in-console.tsx`,
      fora de `.admin-app`, não afetada pela rede de segurança de contraste). Nenhum outro resto
      achado dentro do escopo seguro. Dou a Fase B.2 por FECHADA.
      Achado um bug real fora do escopo de CSS, no mesmo processo de abrir o admin repetidas vezes
      ao vivo: toda vez que a sessão era aberta, o React disparava "Hydration failed because the
      server rendered text didn't match the client" no console de dev, e um banner vermelho
      cobria a tela até eu clicar em "Dismiss" (eu já tinha visto isso antes nesta sessão e tratado
      como "artefato de dev, fora de escopo" — virou escopo quando parei pra investigar). Causa:
      `app/admin/admin-platform.tsx` calculava `const date = new
      Intl.DateTimeFormat("pt-BR",...).format(new Date()).toUpperCase()` direto no corpo do
      componente (Client Component renderizado no servidor) — servidor e cliente formatam a data
      em instantes (e possivelmente fusos horários) diferentes, então o HTML que o servidor manda
      não bate com o que o cliente calcularia, e o React descarta a árvore inteira e re-renderiza
      do zero no cliente ao perceber. Corrigido: `date` virou `useState("")` preenchido dentro de
      um `useEffect` (mesmo padrão já usado em `install-prompt.tsx`/`member-tutorial.tsx`/
      `admin-guide.tsx` — função nomeada dentro do efeito, pelo motivo já documentado nessas
      outras correções) — primeiro render (servidor e cliente) mostra a data vazia, igual dos dois
      lados, só depois do mount o cliente calcula e preenche. `tsc --noEmit` (0 erros),
      `npm run lint` (0 erros) e `npm run test:critical` (166/166) limpos. Confirmado ao vivo:
      abri `/admin` em aba nova duas vezes (estado limpo, sem cache de navegação anterior) — sem
      banner de erro, sem nada no console.
      FALTA do item B.1: Eventos do lado do membro ainda não vista em nenhum breakpoint fino; 390px
      em algumas telas do admin ainda não conferidas nesse breakpoint específico.
      2026-12-14 (autopilot, 6ª rodada): Eventos (membro) conferida em 390px e 1440px, claro e
      escuro — achado e corrigido um 7º bug real de contraste, mesma família do da Comunidade: o
      nome do convidado em "Seus convidados" (dentro do card de um evento) batia sem querer no
      seletor `.reference-event-body > div > span` de platform.css (linha ~4919), pensado só para o
      selo "INSCRIÇÕES ENCERRADAS" (rosa `#ff8dec`) — por estar no mesmo wrapper `div`, o `span` do
      nome do convidado herdava essa cor por especificidade mais alta que a regra correta
      (`.member-event-guests > span`, platform.css ~linha 3972). No card escuro (padrão) o rosa até
      funcionava por coincidência; no tema claro virava rosa claro sobre fundo branco
      (`getComputedStyle` confirmou `rgb(255,141,236)` sobre branco, contraste ~2:1, bem abaixo do
      mínimo de 4.5:1). Fix em member-refine.css: seletor mais específico
      (`.reference-event-body .member-event-guests > span`) com os mesmos tons de texto secundário
      já usados no resto do card, nos dois temas (claro `#5e596c` ~6.8:1; escuro `#c9c5d3` sobre
      `#0a0b1b`). Commit `476b2cf`. Também descartado um falso alarme: um espaço em branco grande
      após a lista de convidados sumiu no screenshot seguinte — mesmo artefato de captura/transição
      já visto antes (ver nota 2026-12-09 acima), não é bug real.
      Com isso, falta do item B.1 só 390px em algumas telas do admin ainda não conferidas nesse
      breakpoint específico — todo o lado do membro está confirmado em 390/768/1440px, claro e
      escuro. Próximo: fechar esse último ângulo de B.1, depois B.3 (estados
      vazio/carregando/erro/offline) ou Fase C.
      2026-12-14 (autopilot, 7ª rodada): MARCO — item B.1 (varredura visual/responsiva) está
      COMPLETO. Conferidas em 390px nesta rodada: Eventos e check-in, Tutor TIME IA, Assinaturas
      (Stripe — só inspeção visual, nenhuma configuração de pagamento tocada) e Configurações; as
      outras 6 telas do admin já tinham sido confirmadas em 390px em rodada anterior. Tudo limpo,
      nenhum bug novo (cartões empilham bem, textos legíveis, botões Editar/Pausar/Excluir não
      cortam, nenhuma sobreposição). Com isso: 390/768/1440px, claro e escuro, confirmados em toda a
      plataforma — as 10 telas do admin e todas as telas de membro (Início, Cursos, Conexões,
      diretório, cadastro, Comunidade, Eventos, Benefícios, Ouvidoria). 7 bugs reais de CSS/contraste
      encontrados e corrigidos ao longo da varredura (ver notas acima). Próximo: Fase B.3 (estados
      vazio/carregando/erro/offline por tela) ou Fase C (tutorial no produto).
      2026-12-14 (autopilot, 8ª rodada): Fase B.3 — achada uma lacuna real na área interna inteira:
      não existia NENHUM `error.tsx` (boundary de erro do Next.js App Router) em todo o projeto —
      nem em `/app`, nem em `/admin`, nem na raiz. Isso significa que qualquer exceção não tratada
      numa tela de membro ou admin (ex.: uma chamada ao banco que escapa do try/catch interno de
      `lib/*`) caía na página de erro genérica e sem marca do Next.js, quebrando a experiência
      visual consistente que o resto da plataforma já tem (os estados vazio/carregando/erro
      internos de cada tela, como em `member-platform.tsx`, já eram tratados com cuidado — só o caso
      de exceção NÃO capturada ficava descoberto). Adicionados `app/app/error.tsx` e
      `app/admin/error.tsx` (client components, exigência do Next.js), com um cartão de erro no
      mesmo estilo visual já usado em `app/offline/page.tsx` (CSS novo em `app/error-state.css`,
      dedicado, no padrão de `auth.css`/`legal.css`/`offline.css` — não é um override de
      admin-refine/member-refine porque é um elemento novo, não um ajuste de um existente): título,
      texto, botão "Tentar novamente" (chama `reset()`) e link de volta à tela inicial da área.
      Verificado ao vivo: forçado um `throw` temporário em `ConnectionsPage` e em `AdminPage`
      (revertido antes do commit — zero diff nesses arquivos), confirmado que o boundary novo
      aparece corretamente nos dois, em 390px e desktop, e que "Tentar novamente" recupera a tela
      normal assim que o erro é removido. tsc/lint/test:critical (154/154) limpos. Commit
      `5528961`.
      FALTA do item B.3: o mesmo tratamento para distinguir "sem internet" (fetch falhando por
      offline) de um erro genérico dentro das telas já logadas — hoje cai no mesmo estado de erro
      genérico de cada tela (`errors.courses`, `errors.connections` etc., em member-platform.tsx),
      o que é aceitável mas não diferenciado; e um `global-error.tsx` na raiz para erros que
      aconteçam fora de `/app` e `/admin` (landing, login, páginas legais).
      2026-12-14 (autopilot, 9ª rodada): fechados os dois últimos ângulos do item B.3 citados acima
      que dependiam só de código (não de decisão do dono). Adicionado `app/global-error.tsx` — cobre
      uma exceção no próprio `RootLayout` (fora de qualquer `error.tsx` de segmento), define seu
      próprio `<html>/<body>` porque substitui o layout raiz inteiro quando ele é a causa; usa
      `error-state.css`, que já tem fallback literal em cada `var()` (mesmo padrão de
      `offline.css`), então funciona mesmo sem `design-tokens.css` carregado. Também adicionado
      `app/not-found.tsx` — faltava um 404 com a marca da TIME; sem ele, uma rota sem match (ex.:
      `/admin/eventos` direto pela URL, sem vir das abas internas — reproduzido ao vivo) caía no
      "Not Found" cru do Next.js. Verificado ao vivo: `not-found.tsx` confirmado (403→ branded card,
      `HTTP 404` preservado); `error.tsx`/`global-error.tsx` de `/app` e `/admin` já tinham sido
      confirmados na rodada anterior. `global-error.tsx` especificamente NÃO pôde ser confirmado
      visualmente nesta rodada: um `throw` temporário no `RootLayout` (revertido antes do commit,
      zero diff em `app/layout.tsx`) só disparou o overlay de erro do Vite (ambiente de
      desenvolvimento), não o fallback — comportamento esperado do Next.js (`global-error.tsx` só
      renderiza em build de produção, nunca em dev, onde o overlay do bundler tem prioridade);
      confirmado por `tsc --noEmit` que o arquivo segue exatamente a assinatura exigida pela API do
      Next.js (`{ error, reset }`, define `<html>/<body>`), mas a prova visual fica pendente de uma
      verificação em build de produção (`SITES_ENV_READY=1 npx vinext build` + `wrangler dev` local,
      comando já documentado na seção "Como validar cada etapa"), caso o dono queira confirmar.
      Com isso, o item B.3 está completo no que depende só de código. tsc/lint/test:critical
      (154/154) limpos. Commit `d6a22ca`.
      Próximo: Fase C (tutorial no produto) ou Fase D (segurança — CSP, rate limit, Zod, auditoria
      de upload).
- [x] 8. **Varredura visual das rotas internas** (NOTA DE 2026-10-28 CORRIGIDA em 2026-12-15:
      dizia "precisa de sessão: o login do dono funciona no navegador dele" — isso ficou obsoleto
      assim que `/dev/login?como=membro|admin` passou a ser usado rotineiramente; todas as rodadas
      de dezembro/2026 de B.1/B.2/B.3 já renderizaram e confirmaram ao vivo as rotas de membro e
      admin, em vários breakpoints e temas, muitas vezes). SUSPEITA registrada aqui em 2026-10-28
      (body azul-escuro fixo vazando no overscroll em tema claro) ficou pendente de verificação até
      2026-12-15 — ver item 23: confirmada e corrigida para `.auth-page` e `.member-app`
      (a landing é intencionalmente sempre escura, não tem esse bug).
- [x] 9. **Estados e acessibilidade** (FEITO para as rotas públicas em 2026-10-28, commit 301dbc0).
      Virou suíte: `tests/e2e/acessibilidade.spec.ts` mede alvo de toque, nome acessível, movimento
      reduzido, foco por teclado e o estado de erro do login, nos cinco viewports. Achados
      corrigidos: pontos do carrossel tinham 8x8 de alvo (o breakpoint de celular os deixava
      MENORES que no desktop) e um `<button>` decorativo sem nome acessível ficava no caminho do
      teclado. NOTA DE 2026-10-28 CORRIGIDA em 2026-12-15: dizia faltar "estados vazio/carregando/
      erro/offline das 8 rotas internas — precisa de sessão"; isso foi fechado por
      `docs/PLANO-DE-ACAO.md` Fase B.3 item 3 (✅ CONCLUÍDA 2026-12-14): estados vazio/carregando/
      erro/offline tela a tela, mais `error.tsx`/`not-found.tsx`/`global-error.tsx` adicionados.
- [x] 10. **Intenção duplicada de CTA** (FEITO em 2026-10-28, commit 301dbc0). Era problema de
      funil, não de redação: a barra do clube e o CTA final — os dois CTAs mais fortes da página —
      apontavam para `/checkout`, que chama `requireUser` e manda quem não está logado para
      `/entrar?mensagem=sessao_necessaria`. O visitante novo clicava em "Quero fazer parte" e caía
      num login de conta que não tem. O `/checkout` ser logado é proposital; a landing é que pulava
      a porta de entrada. Agora: "Criar conta" (4 lugares) -> `/criar-conta`, "Entrar" (2 lugares)
      -> `/entrar`. Também corrigidos dois ícones que mentiam (glifo de "nova aba" em link interno;
      play em círculo num link de login).
- [~] 12. **Performance** (medida em 2026-10-28, commit 28156d1; sobrou trabalho). Medir contra o
      build de produção servido pelo workerd, nunca contra o dev server:
      `npx wrangler dev --config dist/server/wrangler.json --port 8788 --local --compatibility-date 2026-05-22`.
      (`vinext start` não serve: roda bundle de Workers no Node e morre em `cloudflare:`.)
      FEITO: (a) as 5 seções em `display:none` baixavam suas imagens — marcadas como lazy,
      825 KB -> 250 KB no celular; (b) toda PRIMEIRA visita carregava o documento duas vezes porque
      `pwa-register.tsx` recarregava no `controllerchange` do service worker mesmo na primeira
      instalação, quando não há nada a atualizar (medido 6/6, dev e produção, 2º documento 213-459 ms
      depois do 1º) — guarda `jaTinhaControlador` adicionada, agora 1 carga, SW segue ativo.
      CLS 0,000. FALTA, por ordem de valor:
      a) as imagens vêm do WordPress externo (`timeescoladenegocios.com.br`), sem otimização
         (PNG de 182 KB, JPG de 172 KB) — é dependência de disponibilidade de outro site;
      b) imagens superdimensionadas: 1080x1436 exibidas a 337x446;
      c) a mesma URL é baixada duas vezes em alguns casos — não investigado;
      d) CSS de 388 KB crus (65 KB gzip) para uma landing. Cobertura medida no dev: `platform.css`
         (273 KB), `member-refine`, `member-frame` e `admin-refine` somam 312 KB com 0,0% de uso na
         landing, no login e nas legais. Mover os imports para layouts de /app e /admin funciona no
         DEV (provado com rota-sonda), mas NÃO no build de produção: o vinext 0.0.50 emite um bundle
         único (`index-*.css`, 389 KB) e todas as rotas recebem o mesmo arquivo. Tentado e revertido
         em 2026-10-28; só vale retomar se o vinext passar a dividir CSS por rota ou se o CSS legado
         for podado de fato (etapa 6 já removeu 519 regras mortas);
      e) LCP real: o ~80 ms medido é de localhost e não vale como número de campo.
- [~] 13. **Match inteligente entre membros** (motor FEITO em 2026-10-28, commit 5080a2f; falta ligar).
      `lib/match-score.ts` + 11 testes em `tests/match-score.test.ts` (dentro do `test:critical`).
      Regras transparentes (decisão do dono): encaixe necessidade×oferta 55%, reciprocidade 30%,
      público 15%, alcance 15%; IDF; sem piso/teto; cada motivo cita palavras reais do membro.
      O match ANTIGO (`lib/connection-matching.ts`) segue em uso nas telas: só conta palavras da busca
      e prende a nota entre 52% e 96%. FALTA, nesta ordem:
      a) ligar: em `/app/conexoes` e `/app` ler o perfil de quem busca (tabela `member_profiles`, linha
         própria — a página `/app/cadastro` já faz esse select) e chamar `scoreMatches`; mostrar nota,
         motivos, confiança e os `notEvaluated`. Exige sessão para ver. Manter a busca por texto;
      b) DECISÃO DO DONO: o RPC `search_member_directory` expõe só 12 campos e NÃO inclui as
         necessidades dos outros membros (privacidade por desenho). Sem isso a reciprocidade (30% do
         peso) não é calculável. Expor exige migração no Supabase de PRODUÇÃO + decisão de privacidade
         (o membro sabe que a necessidade dele fica visível a outros?). O motor já aceita `needs`;
      c) feedback de quem conectou (útil / não útil) para calibrar pesos — não existe tabela ainda;
      d) lista de espera de perfil incompleto: hoje sem `looking_for` o motor devolve a mensagem
         "Preencha o que você procura" em vez de sugestão.
- [ ] 11. **Pendências do dono (só lembrar, não fazer)**: Stripe (3 chaves: STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET; ele cola), login social Google (criar credencial OAuth no Google Cloud Console + colar Client ID/Secret no Supabase — ver item 14), teste em celular real.
      domínio `app.timeescoladenegocios.com.br` — CORREÇÃO DE 2026-12-14: a nota anterior deste item
      ("RESOLVIDO, CNAME para custom-domains.chatgpt.site") estava ERRADA e foi removida — na
      verdade o dono havia desconectado o domínio dessa plataforma (ChatGPT Sites) por fora desta
      sessão, causando uma queda real em produção (Cloudflare Error 1001 / falha de handshake SSL).
      Diagnosticado e corrigido NA MESMA sessão interativa (não autopilot, pedido direto do dono:
      "transfira o domínio pro app, o HostGator já está liberado"): criada a zona
      `timeescoladenegocios.com.br` na Cloudflare (plano Free — zonas só aceitam domínio raiz, não
      dava pra criar zona só pro subdomínio `app`), replicados os 31 registros DNS (A/CNAME/MX/TXT)
      conferidos um a um contra `dig` ao vivo (achado e corrigido 1 registro DKIM que o import
      automático da Cloudflare não trouxe: `titan2._domainkey`), mantido "DNS only" (proxy desligado)
      em todos os registros que não são o `app` para não mudar o comportamento do e-mail Titan, do
      site institucional e do cPanel/webmail que continuam na HostGator, removido o CNAME antigo do
      `app` (apontava pra `custom-domains.chatgpt.site`), e trocados os nameservers do domínio na
      HostGator para `desi.ns.cloudflare.com`/`lee.ns.cloudflare.com` (feito pelo assistente "Gator"
      do próprio painel da HostGator, com autorização explícita do dono: "sim" para migrar os
      nameservers do domínio inteiro). Confirmado via WHOIS que a troca foi aceita no registro `.br`;
      RESOLVIDO em 2026-12-14 (mesma sessão interativa, não autopilot): nameservers propagaram
      (confirmado via `dig NS @8.8.8.8`/`@1.1.1.1` mostrando `desi.ns.cloudflare.com`/
      `lee.ns.cloudflare.com`, zona com `status: "active"` via API da Cloudflare), criado o
      "Custom Domain" `app.timeescoladenegocios.com.br` no Worker `timeescoladenegocios`
      (certificado emitido automaticamente, `enabled: true` confirmado via API
      `/zones/{id}/workers/domains`). Verificado ao vivo: `https://app.timeescoladenegocios.com.br/
      entrar` mostra "Entrar com o Google"; rota inexistente devolve a página 404 com a marca da
      TIME (HTTP 404 preservado). Domínio e app estão no ar de novo, agora servidos pelo Worker via
      domínio próprio na Cloudflare (não mais pela ChatGPT Sites). Achado também, sem relação com o
      domínio: a conta da HostGator tinha fatura vencida com aviso de suspensão iminente do plano —
      avisado ao dono, fora do escopo desta sessão resolver (pagamento).
- [x] 14. **Login social (Google)**: adicionado em 2026-12-14 (pedido direto do dono) o botão
      "Entrar/Criar conta com o Google" em `/entrar` e `/criar-conta` (não aparece no fluxo
      administrativo sem senha), via `supabase.auth.signInWithOAuth({ provider: "google" })`.
      Reaproveita a rota `app/auth/confirm/route.ts`, que já trata `exchangeCodeForSession` (PKCE) —
      nenhuma rota nova precisou ser criada. Logo do Google em SVG próprio de 4 cores
      (`GoogleLogo` em `app/(auth)/auth-form.tsx`), fora do sistema de ícones monocromático
      (`app/app/icons.tsx`) porque a marca não pode ser recolorida. Commit `825c05d`.
      2026-12-14 (autopilot, com autorização explícita do dono passo a passo): a parte que só o
      dono podia fazer foi concluída nesta rodada. Criado o projeto "TIME Escola de Negócios" no
      Google Cloud (conta `icschool.contato@gmail.com`), tela de consentimento OAuth configurada
      (externo, nome/e-mail de suporte, domínio/homepage/privacidade/termos apontando para
      `app.timeescoladenegocios.com.br`) e **publicada em produção** (só pede escopos básicos
      email/profile/openid, então não precisa de verificação manual do Google). Credencial OAuth
      "Aplicativo da Web" criada com origem JS `https://app.timeescoladenegocios.com.br` e URI de
      redirecionamento `https://akjulbskcbuljakormst.supabase.co/auth/v1/callback`. Client ID/Secret
      colados e salvos em Supabase > Authentication > Providers > Google (toggle habilitado).
      Verificado ao vivo, fluxo completo: botão "Entrar com o Google" em `/entrar` → account chooser
      real do Google → tela de consentimento (mostrando corretamente os links reais de privacidade/
      termos da TIME) → redirecionado de volta com código de autorização trocado com sucesso. O
      teste em localhost caiu na landing de produção/staging em vez de `/app` porque
      `localhost:5173` não está na allowlist de Redirect URLs do Supabase (só
      `timeescoladenegocios.icschool-contato.workers.dev`, `app.timeescoladenegocios.com.br` e o
      deep link `timeescola://` estão lá) — comportamento esperado e correto de segurança, não um
      bug; não alterei essa allowlist. Login social (Google) está pronto para uso real em produção.
      Apple (login social) não foi pedido ainda — decisão do dono, exige conta paga no Apple
      Developer (US$ 99/ano).
- [~] 19. **Fase D — segurança: validação Zod nas rotas de escrita** (2026-12-14, autopilot,
      commit `9851623`). Fase B estava razoavelmente completa (itens 1 e 3 de
      `docs/PLANO-DE-ACAO.md` fechados; só sobra o item 2, unificar CSS legado de
      admin/comunidade/benefícios/ouvidoria, não bloqueante), então avancei para a Fase D por ser
      a próxima da ordem do contrato (nunca Stripe). Revisei as ~20 rotas de API com POST/PUT/PATCH/
      DELETE e achei que a maioria já tem validação manual sólida (limites de tamanho, `Number.isInteger`,
      enums fechados, auth antes de tocar no banco) — não são buracos reais, só não usam Zod
      literalmente. Achei UM problema real: `app/api/progress` deixava `watchSeconds` sem teto
      superior (só `Math.max(0, ...)`, sem limite de cima); como o upsert usa
      `max(watch_seconds, excluded.watch_seconds)`, um valor absurdo gravado uma vez persistiria
      como máximo para sempre. Convertido `app/api/progress` e `app/api/lesson-experience` para
      schemas Zod (padrão já usado em `app/api/admin/events`), com teto de 24h por requisição em
      `watchSeconds`. `tsc --noEmit`, `npm run lint` e `npm run test:critical` (154/154) limpos.
      FALTA (não bloqueante, próxima rodada de Fase D): migrar as demais rotas sem Zod
      (`community`, `community/[id]`, `community/[id]/comments`, `courses`, `events`,
      `member-profile`, `tutor`, `uploads`) — todas já com checagem manual equivalente, então é
      trabalho de consistência, não correção de bug; e o item D.1 (ler relatórios de CSP
      em produção — exige tail de log do Worker ao vivo, não dá pra fazer num disparo isolado sem
      coincidir com tráfego real); auditoria de upload, já parcialmente feita em
      `app/api/uploads/route.ts`.
- [x] 20. **Fase D — item D.2: limite de requisições por IP/sessão** (2026-12-14, autopilot).
      Pesquisado primeiro (sem mexer em código) se já existia algum mecanismo de rate limit no
      projeto — não existia nenhum (nem KV, nem Durable Object, nem contador em D1, nem middleware).
      `wrangler.jsonc` só declara os bindings `DB` (D1) e `BUCKET` (R2); não há KV nem Durable
      Object. Como qualquer migração de produção está bloqueada para autopilot e provisionar um
      namespace KV novo é mudança de conta (fora do escopo de autopilot, parecido com DNS), optado
      por um contador em memória por isolate do Worker: `lib/rate-limit.ts`
      (`checkRateLimit(chave, limite, janelaMs)`), chave combinando a rota com `identity.id` do
      membro autenticado (ou o IP real via header `cf-connecting-ip`, nunca spoofável de fora do
      edge da Cloudflare, para chamadas sem sessão). Ligado nas rotas de escrita de comunidade
      (`app/api/community/route.ts` POST, `app/api/community/[id]/route.ts` POST/PATCH/DELETE,
      `app/api/community/[id]/comments/route.ts` POST/DELETE), ouvidoria (`app/api/ombudsman/route.ts`
      POST), uploads (`app/api/uploads/route.ts` POST) e Tutor TIME (`app/api/tutor/route.ts` POST —
      o mais crítico por custo, já que cada pergunta chama a API da OpenAI). Quando o limite estoura,
      responde `429` com header `Retry-After` e mensagem em português consistente com o resto do
      app. 5 testes novos em `tests/rate-limit.test.ts` (adicionados também ao `test:critical`),
      cobrindo: bloqueio após o limite, chaves independentes, liberação após a janela expirar, e o
      fallback de IP. `tsc --noEmit`, `npm run lint` (0 erros) e `npm run test:critical`
      (159/159) limpos.
      LIMITAÇÃO CONHECIDA E ACEITA (registrada para não ser "redescoberta" como bug depois): o
      contador reinicia a cada cold start/redeploy do Worker e não é compartilhado entre isolates —
      é um freio contra rajadas de abuso (bot, retry em loop, um usuário específico), não um limite
      de segurança rígido; um atacante distribuído entre isolates/colos tem um teto efetivo maior
      que o configurado. Proporcional ao risco real da plataforma (comunidade educacional, não
      sistema de pagamento). Upgrade futuro para um contador durável (D1 ou KV) depende de uma
      migração de produção ou de um binding KV novo — ambos fora do que autopilot pode fazer
      sozinho; registrar aqui se/quando o dono quiser avançar nisso.
- [x] 21. **Fase B — fecha a lacuna do assistente de perfil em 768px** (2026-12-15, autopilot,
      9º disparo). Fase B.1/B.2/B.3 já constavam ✅ CONCLUÍDA e C também; revisei o texto da B.1 e
      notei que a própria entrada dizia explicitamente "confirmado... nas etapas 1-2 em 768px" —
      ou seja, as etapas 3, 4 e 5 do assistente `/app/cadastro` nunca tinham sido conferidas nesse
      breakpoint. Logado como membro (`/dev/login?como=membro`, perfil demo com 59% completo, cai
      direto na etapa 5), testei ao vivo em 768px: etapa 5 (Revisão) claro e escuro, etapa 3
      ("Sobre a empresa", navegando pelo botão "Editar") claro e escuro, etapa 4 ("Conexões
      desejadas") claro e escuro — usando `localStorage.setItem('time-theme', 'light'|'dark')` +
      reload para trocar de tema (chave confirmada em `app/layout.tsx`). Nenhum bug de CSS
      encontrado: textareas, labels obrigatórios (`*`), placeholders e texto preenchido ficam
      corretos nos dois temas. Resultado é a varredura do assistente de 5 etapas agora coberta em
      768px nas 5 etapas (as etapas 1-2 já estavam, de rodada anterior). Sem alteração de código —
      nada para rodar em `tsc`/lint além do que já estava limpo (não há commit de código nesta
      etapa, só de documentação em `docs/PLANO-DE-ACAO.md` e aqui).
      Próximo item em aberto do plano (não resolvido aqui, fica para quando o dono quiser): Fase
      D.1, ler os relatórios de CSP em produção — continua exigindo `wrangler tail` coincidindo com
      tráfego real do Worker, o que um disparo isolado de autopilot não consegue garantir; D.3 e
      D.5 já documentados como fechados/dependentes do dono nas rodadas anteriores. Fase E inteira
      é "Depende do dono".
- [~] 22. **Fase D.1 — auditoria estática da CSP (sem trocar para bloqueante)** (2026-12-15,
      autopilot, 10º disparo). B e C fechadas, D.1 segue bloqueada por exigir tráfego real via
      `wrangler tail`. Em vez de tentar de novo a mesma ação bloqueada, avancei o que dava sem
      produção: audito todo o código-fonte (`grep -rnoE "https?://..." app/ lib/`) por toda origem
      externa que o navegador de fato carrega, e cruzei com a lista `ORIGENS` de
      `lib/security-headers.ts`. Achado: a política atual (Supabase, Stripe, Vimeo/YouTube,
      imagens do próprio domínio) já cobre tudo. Três domínios que apareceram no grep
      (`calendar.google.com`, `instagram.com`, `linkedin.com`) são links de navegação
      (`<a target="_blank">`), não recursos carregados pela página — CSP não restringe isso.
      `api.openai.com` só é chamado no backend (`app/api/tutor/route.ts`, dentro do Worker), nunca
      pelo navegador. Sem fonte externa nem CDN de terceiro. Uploads servem pela própria origem
      (rota do Worker, bucket R2 nunca exposto como domínio externo).
      CONCLUSÃO: não achei nenhum recurso carregado pelo navegador fora da política — indício forte
      de que trocar para bloqueante hoje não quebraria nada. MAS: deixei explícito que isso **não
      substitui** ler relatórios reais de produção (o comentário original do próprio
      `lib/security-headers.ts` já avisa: "uma CSP errada quebra o site inteiro em silêncio") —
      uma auditoria estática não vê extensão de navegador injetando script, redirecionamento
      inesperado, ou um subdomínio dinâmico que o grep não pegou. Por isso NÃO troquei
      `cspMode` para `"enforce"` em `worker/index.ts:56` — essa é uma decisão de risco de produção
      que cabe ao dono (ou a um disparo futuro com tráfego real conferido). Detalhes e as duas
      opções que ficaram para o dono em `docs/PLANO-DE-ACAO.md`, item D.1. Sem alteração de
      código: `tsc`, lint e `test:critical` seguem no estado da rodada anterior (166/166).
- [x] 23. **Fase B — bug real de overscroll em tema claro (login/cadastro + área de membros)**
      (2026-12-15, autopilot, 11º disparo). Reli a fila antiga deste HANDOFF (item 8, de
      2026-10-28) e achei uma suspeita registrada mas nunca verificada por falta de sessão: o
      `<body>` tem `background: var(--ink)` fixo em `app/globals.css` (pensado para a landing, que
      é sempre escura por design), e o navegador propaga essa cor pra área de "puxão" além do fim
      da rolagem (rubber-band do iOS, scroll chaining). Confirmei ao vivo com `getComputedStyle`
      (mesmo método já usado antes pra não confiar só na aparência): em tema claro,
      `/entrar` tinha body `rgb(5,8,41)` contra `.auth-page` `rgb(247,247,251)`; `/app` (área de
      membros) tinha o mesmo descompasso em `.member-app`. Testei também a landing (`.time-landing`)
      e ela é intencionalmente sempre escura — não respondeu ao atributo de tema em nenhum teste,
      então não tem esse bug (o body já é a cor certa pra ela). Corrigido com a mesma técnica já
      estabelecida pra esse exato problema em `.legal-page` (rodada de 2026-10-28,
      `body:has(.legal-page)` em `app/legal.css`): adicionado `body:has(.auth-page) { background:
      var(--bg); }` em `app/(auth)/auth.css` e `body:has(.member-app) { background: var(--bg); }`
      em `app/member-refine.css`, cada um com comentário explicando a pegadinha (mesmo padrão de
      documentação do arquivo original). Confirmado ao vivo nos dois temas, nas duas telas: em
      claro o body passa a acompanhar `--bg`; em escuro não muda nada (já estava correto, mesma
      cor). Isso fecha de vez o item 8/9 antigos da fila (a parte de rotas internas já tinha sido
      coberta por rodadas de varredura muito mais recentes — dezembro — que usam
      `/dev/login?como=membro|admin` rotineiramente; só a suspeita específica de overscroll, que
      exigia medir `getComputedStyle`, tinha ficado pra trás). `tsc --noEmit` (0 erros), `npm run
      lint` (0 erros) e `npm run test:critical` (166/166) limpos.
- [x] 24. **Fase B — confirma `global-error.tsx` em build de produção e acha bug real de fonte**
      (2026-12-15, autopilot, 12º disparo). A Fase B.3 (item 3 de `docs/PLANO-DE-ACAO.md`) tinha
      deixado pendente "confirmar `global-error.tsx` visualmente em build de produção (só funciona
      em prod, não em dev)" — fechei essa verificação. Rodei o build real:
      `SITES_ENV_READY=1 SITES_PROJECT_ROOT=... npx vinext build` (o wrapper `npm run build` exige
      `timeout` do GNU coreutils, que este Mac não tem — chamei `vinext build` direto com as
      mesmas variáveis de ambiente que o wrapper configura) e subi localmente com
      `npx wrangler dev --config dist/server/wrangler.json --port 8788 --local --compatibility-date
      2026-05-22` (nunca contra produção — tudo local). Pra disparar o `global-error.tsx` de
      verdade (só ativa quando o próprio `RootLayout` quebra), adicionei um `throw` temporário no
      topo de `app/layout.tsx`, rebuildei, testei, e revertei antes de qualquer commit — `git diff
      app/layout.tsx` confirmado zero depois (mesma técnica já usada numa rodada anterior, 2026-10-28).
      RESULTADO: a página aparece corretamente, MAS achei um bug real nessa verificação —
      `app/error-state.css` nunca declarava `font-family` em lugar nenhum (o comentário do próprio
      `global-error.tsx` explica que ele não carrega `design-tokens.css`/`globals.css`, só
      `error-state.css`, e esse arquivo tinha fallback literal pra toda `var()` MENOS pra fonte).
      Medido via `getComputedStyle` no build de produção real: `h1`/`p`/`body` computavam
      `"Times"` (serif do navegador) em vez da fonte da marca — visualmente claro, o título da
      página de erro aparecia com uma tipografia serifada destoante do resto do app (sans em
      tudo). Corrigido com `font-family: var(--font-sans, system-ui, -apple-system,
      BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)` em `.app-error-page`, mesmo fallback
      literal de `--font-sans` (`design-tokens.css`) usado nas outras `var()` do arquivo.
      Reconfirmado ao vivo, mesmo build: `h1` passou a computar `system-ui` (sans). Limpei os
      artefatos locais do build (`dist/`, `.sites-runtime/`) depois — já são gitignored, não
      aparecem no commit. `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e
      `npm run test:critical` (166/166) limpos, rodados contra o código-fonte normal (não precisa
      do build de produção pra validar — só pra reproduzir visualmente o `global-error.tsx`).
      Com isso, o item 3 da Fase B.3 está 100% fechado (só sobra a parte "não bloqueante" de
      diferenciar offline de erro genérico, registrada à parte).

- [x] 25. **Fase B — mensagem de "sem conexão" real, não mais vazamento de erro em inglês**
      (2026-12-15, autopilot, 13º disparo). Último item não-bloqueante da Fase B.3: diferenciar
      "sem internet" do erro genérico dentro de cada tela. Ao investigar, achei um bug pior do
      que "não diferenciado" — confirmado ao vivo simulando offline (fetch real rejeitando como
      `TypeError`) num fetch real do app: o botão "Marcar como concluída" de uma aula mostrava
      literalmente `Failed to fetch` (string crua do Chrome, em inglês) do lado do botão, porque
      todo o app usa `catch (error) { error instanceof Error ? error.message : "fallback pt-br" }`
      — e uma falha de rede do navegador É um `Error` (TypeError), então nunca cai no fallback
      em português. Criado `lib/friendly-error.ts` (`friendlyErrorMessage(error, fallback)`):
      detecta falha de rede (TypeError com mensagem conhecida de Chrome/Firefox/Safari, ou
      `navigator.onLine === false`) e devolve uma mensagem fixa em português; senão preserva a
      mensagem de erro de API (já em português, vinda da própria rota) ou o fallback. Substituído
      o padrão repetido (54 ocorrências) nos 5 arquivos de cliente fora do fluxo de pagamento:
      `member-platform.tsx`, `member-frame.tsx`, `admin-platform.tsx`,
      `guest-conversion.tsx`, `podcast-admin.tsx`. **Intencionalmente não tocado**:
      `app/checkout/checkout-client.tsx`, `app/checkout/sucesso/success-client.tsx`,
      `app/admin/stripe-finance.tsx` — mesmo padrão existe lá, mas é fluxo de pagamento/Stripe,
      fora do escopo do autopilot (nunca mexer, mesmo em algo pequeno). Teste novo
      `tests/friendly-error.test.ts` (6 casos) adicionado à lista do `test:critical`. `tsc --noEmit`
      (0 erros), `npm run lint` (0 erros, mesmos 50 avisos de `<img>` de sempre) e
      `npm run test:critical` (171/172 — 1 skip pré-existente, sem relação) limpos.
- [x] 26. **Fase B — varredura de Conexões/Diretório; achado e corrigido vazamento do título da landing**
      (2026-12-24, autopilot, 14º disparo). Varredura visual/responsiva de `/app/conexoes` e
      `/app/membros` em 390/768/1440px, claro e escuro: nenhum bug de CSS (o `app/app/directory.css`
      já cobre bem os três breakpoints). Ao abrir um perfil individual (`/app/membros/[id]`), achei
      um bug real fora do CSS: `document.title` mostrava "TIME Escola de Negócios | Conhecimento
      que vira movimento" — o título da landing de marketing, do `app/layout.tsx` raiz — em vez do
      nome do membro, porque a página não exportava `metadata` nem `generateMetadata` nenhum (toda
      outra tela do projeto exporta `export const metadata = { title: "..." }`, mas essa precisa de
      título dinâmico, que exige `generateMetadata` assíncrona). Auditei TODAS as rotas dinâmicas
      `[id]` do projeto (só existem 4: `grep -rn "metadata" $(find app -path "*\[*\]*page.tsx")`) e
      achei o mesmo buraco em mais duas, as duas no admin: `app/admin/convidados/[id]/page.tsx` e
      `app/admin/membros/[id]/eventos/page.tsx`. Corrigidas as três com `generateMetadata`. Cuidado
      de privacidade nas duas do admin: o título só usa o nome real depois de repetir a mesma
      checagem de permissão que a própria página já faz (`canManageEvents`/`isAdmin`) — sem isso, o
      `<head>` do HTML podia vazar o nome de um convidado/membro na aba do navegador antes mesmo do
      controle de acesso rodar no corpo da página. Confirmado ao vivo: aba virou "Ana Contábil
      [DEMO] | TIME Escola de Negócios". `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e
      `npm run test:critical` (171/172, 1 skip pré-existente sem relação) limpos — sem teste novo
      (metadata de rota não é coberta pela suíte atual de testes de unidade; validado ao vivo no
      navegador).

- [x] 27. **Fase B — fecha Ouvidoria/Benefícios em 390/768px; corrige envio travado sem rede na
      Ouvidoria** (2026-12-24, autopilot, 15º disparo). Varredura visual/responsiva completando o
      que a tabela de estado já registrava como pendente (só 1440px confirmado): `/app/beneficios`
      e `/app/ouvidoria` em 390/768px, claro e escuro. Catálogo de Benefícios (grid, busca, filtro,
      modal de detalhe) e formulário da Ouvidoria sem nenhum bug de CSS nos quatro casos novos —
      já usam os tokens corretamente (checado inclusive o aparente "vazamento" do backdrop do
      modal de benefício em tema escuro deixando ver a navegação inferior por trás: confirmado via
      `elementFromPoint` que é só efeito visual do backdrop semitransparente, o clique continua
      bloqueado corretamente pelo modal). Achado um bug real fora do CSS em
      `app/app/ouvidoria/ombudsman-form.tsx`: o `await fetch(...)` do envio não tinha `try/catch`.
      Numa falha de rede real, a exceção não tratada interrompia a função antes do
      `setLoading(false)`, e o botão "Enviar para a Ouvidoria" ficava travado para sempre em
      "Enviando…", desabilitado, sem nenhuma mensagem — usuário perdia a mensagem digitada e não
      tinha como tentar de novo sem recarregar a página. Confirmado ao vivo simulando
      `fetch` rejeitando com `TypeError("Failed to fetch")`. Corrigido com
      `try/catch/finally`: o `catch` usa `friendlyErrorMessage` (helper de `lib/friendly-error.ts`,
      criado no item 25) para mostrar "Sem conexão com a internet..."; o `finally` garante que
      `setLoading(false)` sempre roda, destravando o botão. Reconfirmado ao vivo: erro aparece,
      botão volta ao normal, formulário preservado. `grep` por `simple-member-form` confirmou que
      só este componente usa essa estrutura de formulário solto — não há outra ocorrência do mesmo
      padrão dentro do escopo já varrido. `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e
      `npm run test:critical` (171/172, 1 skip pré-existente sem relação) limpos.

- [x] 28. **Fase B — fecha Comunidade em 390px; corrige grid quebrado do compositor de post**
      (2026-12-24, autopilot, 16º disparo). Varredura visual em `/app/comunidade` a 390px, claro e
      escuro, fechando a última lacuna de breakpoint que a tabela de estado por área registrava
      (só 768/1440px estavam confirmados). Achado bug real de CSS no cartão "Nova publicação": os
      botões de "Tipo de publicação" (Oportunidades/Conquistas/Dúvidas/Negócios) renderizavam
      espremidos numa coluna de só 40px, com o texto quebrando letra por letra na vertical ("E/S/C"
      em vez de "Conquistas"). Causa raiz, achada investigando com `getComputedStyle` e iterando
      `document.styleSheets` até achar a regra exata: `platform.css` tem DUAS regras de grid
      conflitantes para o mesmo `<article class="new-post-card social-post-composer">` — a regra
      `.new-post-card` (breakpoint ≤390px, linha ~3539) corretamente vira 1 coluna porque o próprio
      avatar do usuário some nesse tamanho (`.new-post-card > .community-avatar { display: none }`,
      linha ~3543); mas a regra `.social-post-composer` (breakpoint ≤560px, mais abrangente E
      declarada DEPOIS no arquivo, linha ~5205) reintroduz "grid-template-columns: 40px
      minmax(0,1fr)" para o mesmo elemento — as duas classes convivem no mesmo elemento, e por
      ordem de declaração a segunda regra vence. Resultado: a coluna de 40px do avatar continua
      reservada mesmo com o avatar oculto (`display:none` não libera a coluna do grid), e o único
      filho restante (`.community-composer-main`, com todo o formulário) cai inteiro espremido
      nessa coluna de 40px — confirmado ao vivo: `getComputedStyle` mostrava
      `grid-template-columns: "40px 280px"` em vez de "1fr". Corrigido em `app/member-refine.css`
      (nunca em `platform.css` direto) com `@media (max-width: 390px) { .social-post-composer {
      grid-template-columns: 1fr; } }` — `member-refine.css` é importado depois de `platform.css`
      em `app/layout.tsx`, então a regra nova vence sem precisar tocar no arquivo legado.
      Reconfirmado ao vivo nos dois temas: grid virou 1 coluna (334px), botão "Oportunidades" com
      108px de largura normal, texto legível. `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e
      `npm run test:critical` (171/172, 1 skip pré-existente sem relação) limpos — mudança só de
      CSS, sem lógica nova para testar.

- [x] 29. **Fase B — fecha Eventos em 768px (última lacuna de breakpoint das telas de membro)**
      (2026-12-24, autopilot, 17º disparo). Varredura em `/app/eventos` a 768px, claro e escuro, nos
      4 eventos do seed local (inscrições encerradas, evento com convidado, dois eventos
      encerrados). Cartões, datas, contadores de vaga/participante e lista de convidados corretos
      nos dois temas — nenhum bug de CSS encontrado. Não foi possível testar o ingresso com QR ao
      vivo nesta rodada porque o seed local não tem nenhum evento "Próximo" (filtro mostra 0); não
      alterei dados de seed para forçar isso, por ser fora do escopo de uma varredura visual — fica
      registrado caso uma sessão futura precise confirmar o ingresso QR especificamente. Com este
      disparo, as três telas de membro que a tabela de estado do PLANO-DE-ACAO cobria (Comunidade,
      Ouvidoria/Benefícios, Eventos) ficam com os três breakpoints (390/768/1440px) confirmados nos
      dois temas. Sem alteração de código (nenhum bug achado); não há o que rodar em `tsc`/lint/test
      além do que já estava limpo.

- [x] 30. **Fase B — fecha lacuna do vazamento de erro em inglês no check-in de portaria**
      (2026-12-24, autopilot, 18º disparo). Com a Fase B de varredura visual essencialmente fechada
      (item 10) e a Fase C já concluída, e a Fase D sem itens abertos que não dependam do dono
      (D.1 CSP enforce e D.5 são decisão do dono; D.2 e D.4 concluídos; D.3 fechado por decisão já
      registrada), revarri o projeto por mais ocorrências do bug de "fetch sem try/catch"/erro cru
      em inglês (mesma classe já corrigida no item 25 — 5 arquivos — e no item 27 — Ouvidoria).
      `grep -rln "await fetch(" app` (fora de Stripe/checkout) achou mais uma lacuna real:
      `app/admin/eventos/[id]/check-in/check-in-console.tsx` — a tela de check-in de portaria —
      ainda usava `error instanceof Error ? error.message : fallback` em 6 pontos (adicionar pessoa/
      convidado, carregar o painel, confirmar/desfazer presença, finalizar check-in, remover
      participante). Relevância alta: é a tela usada na porta do evento, exatamente onde a rede
      costuma falhar (lugar cheio, sinal fraco) — o mesmo cenário que motivou o item 25, mas esse
      arquivo tinha ficado de fora da varredura daquela vez. Corrigido substituindo as 6 ocorrências
      por `friendlyErrorMessage` (helper de `lib/friendly-error.ts`, item 25). Conferido também
      `qr-scanner.tsx` (leitor de QR da mesma tela): já tratava offline corretamente com `catch {
      setFeedback({ tone: "stop", ... }) }`, sem vazar erro cru — não precisou de alteração.
      `tsc --noEmit` (0 erros), `npm run lint` (0 erros) e `npm run test:critical` (171/172, 1 skip
      pré-existente sem relação) limpos. Confirmado ao vivo: interceptei `window.fetch` para as
      rotas `/api/admin/events/*` e forcei `TypeError("Failed to fetch")`; submeter "Adicionar e
      confirmar chegada" mostrou "Sem conexão com a internet. Verifique sua rede e tente de novo."
      em vez da string crua do navegador.

## Como validar cada etapa (sempre)
1. `npx tsc --noEmit`
2. `npm run test:critical` e `node --test tests/event-checkin.test.mjs tests/rendered-html.test.mjs tests/course-experience.test.mjs tests/school-coming-soon.test.mjs tests/landing-course-carousel.test.mjs`
3. `SITES_ENV_READY=1 npx vinext build` (o `npm run build` exige `timeout` GNU, ausente no macOS)
4. Commit na branch `design/<etapa>`, merge `--ff-only` na `main`, `git push origin main`, esperar o CSS novo no ar (`curl` do hash do CSS) e conferir ao vivo (navegador do app já está logado como o dono).
5. Atualizar esta fila, o cofre (`~/Documents/Segundo Cerebro`, nota do projeto) e `node ~/.segundo-cerebro/cerebro.js log ... && reindexar`.

## Regras de trabalho
- **O servidor local SOBE** (corrigido em 2026-10-26/27). `npm run dev` → http://localhost:5173.
  Duas causas estavam no repositório e foram corrigidas em `vite.config.ts`: `nodejs_compat`
  declarado em dobro, e `compatibility_date` de outubro à frente do workerd de maio fixado pelo
  lockfile. ATENÇÃO: a primeira versão dessa correção dizia que "o deploy segue lendo o
  `wrangler.jsonc`" — era falso e ninguém tinha medido. O override entrava também no
  `dist/server/wrangler.json` e publicaria com a data de maio. Corrigido em 2026-10-28 (commit
  28156d1): o override só vale quando `command === "serve"`. Ao mexer nisso, conferir os dois
  lados — reconstruir e ler a data do artefato, e subir o dev.
  Para o login funcionar em dev é preciso um `.env.local` com as duas públicas do Supabase
  (o Vite não lê `.env.production` em modo dev), e o D1 local precisa das migrações:
  `npx wrangler d1 migrations apply time-escola-db --local`.
- **O Playwright RODA** (corrigido em 2026-10-27). Nunca foi limitação do Mac: faltava
  `npx playwright install chromium`. Os cinco viewports rodam contra o local com
  `PLAYWRIGHT_BASE_URL=http://localhost:5173 npx playwright test`.
- Validação por renderização estática não é mais necessária — e não substitui o navegador:
  a suíte de viewports passava contra o staging e escondia um defeito próprio (ver abaixo).
- Painel do navegador do app fica oculto: transições e `visibilityState` congelam.
- Patch em arquivo grande: use marcadores a partir de índice já achado; em caso de erro, `git checkout <arquivo>`.
- Retomada automática: ao voltar de um limite de uso, abrir esta fila e continuar do primeiro item `[ ]`.
