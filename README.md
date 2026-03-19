# Clivio

Sistema operacional para equipes de social media, produção audiovisual e operações criativas. A aplicação centraliza clientes, campanhas, conteúdos, calendário, tarefas, arquivos, projetos, produção e configurações por workspace.

## Visão geral

A Clivio foi estruturada para funcionar em dois cenários:

- modo local, sem Supabase, usando bootstrap por mock ou estado vazio e persistência no navegador
- modo autenticado, com Supabase, incluindo login, workspaces remotos, convites, papéis, leitura de notificações e sincronização de dados

O produto suporta três modos de workspace:

- `social_media`: prioriza campanhas, conteúdos e calendário editorial
- `filmmaker`: prioriza projetos, etapas, entregáveis e produção
- `hybrid`: combina os dois fluxos no mesmo workspace

## Módulos do produto

- `Dashboard`: visão executiva e operacional do workspace atual
- `Clientes`: carteira ativa, onboarding, pausados, contatos, próximas entregas e contexto por cliente
- `Campanhas`: janelas de planejamento, ciclos ativos e organização por objetivo/período
- `Conteúdos`: esteira editorial por status, prazo, responsável, briefing, legenda e referências
- `Calendário`: leitura editorial ou de produção com recorte diário e mensal
- `Tarefas`: kanban operacional, lista de apoio, prioridades e vínculos com entidades
- `Arquivos`: acervo centralizado de arquivos, links, referências e anexos por contexto
- `Projetos`: fluxo audiovisual com briefing, janela de produção, responsável e entregas
- `Produção`: etapas, entregáveis, donos, prazos e gargalos do modo filmmaker
- `Configurações`: perfil, preferências, catálogo operacional, workspaces, membros, convites e papéis

## Entidades principais

- `Workspace`: ambiente principal com nome, slug, modo e módulos habilitados
- `Workspace membership`: associação do usuário ao workspace com papel (`admin`, `manager`, `editor`, `contributor`, `viewer`)
- `Workspace invitation`: convites pendentes, aceitos, expirados ou revogados
- `Client`: marca/cliente com contatos, nicho, plano, redes, notas e próximas entregas
- `Campaign`: agrupador operacional de entregas por tema, janela e objetivo
- `Content`: peça editorial com canal, formato, briefing, legenda, deadline, prioridade e status
- `Project`: projeto audiovisual do modo filmmaker
- `Project stage`: etapa de produção vinculada a um projeto
- `Project deliverable`: pacote final com versão, revisão, aprovação e data de entrega
- `Task`: demanda interna vinculável a cliente, conteúdo, campanha, projeto, etapa ou entregável
- `Resource`: arquivo ou link anexado ao contexto operacional correto
- `Activity`: trilha de eventos operacionais do workspace
- `Notification read`: estado de leitura por usuário
- `Settings`: modo do workspace, módulos, canais, tipos de conteúdo e preferências operacionais

## Funcionalidades importantes

- multi-workspace com troca entre ambientes
- papéis e permissões por workspace
- convites de acesso com aceite e revogação
- autenticação por email com Supabase Auth
- reset de senha com redirecionamento para a própria aplicação
- notificações internas e notificações do navegador
- suporte a arquivo local e arquivo remoto via Supabase Storage
- mock workspace para desenvolvimento e smoke test
- navegação dinâmica por modo do workspace
- persistência local para uso sem backend

## Stack

- `React 19`
- `TypeScript`
- `Vite`
- `React Router`
- `Tailwind CSS v4`
- `Supabase JS`
- `Vitest`
- `Playwright`

## Organização de código

```text
src/
  components/   componentes de UI, layout, formulários e blocos reutilizáveis
  config/       configuração de navegação e comportamento por modo
  context/      autenticação, estado global e integrações de app
  data/         repositórios, mapeadores e serviços de persistência
  domain/       mutações, validações e regras de negócio
  lib/          clients e utilitários de infraestrutura
  mockData/     workspace mock usado em bootstrap e seed
  pages/        módulos de tela da aplicação
  scripts/      utilitários para checagem e seed no Supabase
  types/        contratos principais do sistema
  utils/        helpers de formatação, datas, acesso e modo do workspace

db/
  schema.sql                    schema principal do PostgreSQL / Supabase
  auth.sql                      sincronização entre auth.users e public.users
  policies.authenticated.sql    políticas autenticadas
  schema.sqlite.sql             referência anterior de schema SQLite

e2e/
  filmmaker-flow.spec.ts
  notifications-center.spec.ts
  weather-card.spec.ts
  workspace-smoke.spec.ts
  workspace-switcher.spec.ts
```

## Navegação por modo

O sistema habilita e ordena módulos de acordo com o modo do workspace:

- `social_media`: `Dashboard`, `Clientes`, `Conteúdos`, `Campanhas`, `Calendário`, `Tarefas`, `Arquivos`
- `filmmaker`: `Dashboard`, `Clientes`, `Projetos`, `Produção`, `Calendário`, `Tarefas`, `Arquivos`
- `hybrid`: `Dashboard`, `Clientes`, `Campanhas`, `Conteúdos`, `Projetos`, `Produção`, `Tarefas`, `Arquivos`

As configurações sempre permanecem disponíveis.

## Pré-requisitos

- `Node.js`
- `pnpm`

## Instalação

```bash
pnpm install
```

## Desenvolvimento

1. Copie o arquivo de exemplo para `.env`:

```bash
Copy-Item .env.example .env
```

2. Ajuste as variáveis conforme o modo desejado.
3. Se quiser overrides só do frontend, você também pode criar `.env.local`, mas os scripts Node deste projeto leem `.env`.
4. Suba a aplicação:

```bash
pnpm run dev
```

Por padrão, o app roda em `http://localhost:3000`.

## Variáveis de ambiente

| Variável | Obrigatória | Uso |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | apenas no modo autenticado | URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | recomendado no modo autenticado | publishable key para uso no browser |
| `VITE_SUPABASE_ANON_KEY` | opcional | chave legada, mantida apenas como fallback |
| `VITE_DISABLE_SUPABASE` | não | força execução sem Supabase quando `true` |
| `VITE_WORKSPACE_BOOTSTRAP_MODE` | não | controla o bootstrap local: `empty` ou `mock` |
| `SUPABASE_SERVICE_ROLE_KEY` | apenas para scripts | chave administrativa usada por scripts locais |
| `SUPABASE_PROJECT_ID` | não | identificador amigável do projeto para logs/scripts |

## 1. Sem Supabase

Use quando quiser navegar e desenvolver a interface sem autenticação remota.

Exemplo:

```env
VITE_DISABLE_SUPABASE=true
VITE_WORKSPACE_BOOTSTRAP_MODE=mock
```

Nesse modo:

- a rota `/` abre a experiência principal sem login
- os dados podem nascer do mock ou de um workspace vazio
- a persistência do workspace local ocorre no navegador

## 2. Com Supabase

Use quando quiser autenticação, workspaces remotos, permissões, convites e sincronização real.

Exemplo:

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
VITE_DISABLE_SUPABASE=false
VITE_WORKSPACE_BOOTSTRAP_MODE=empty
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"
SUPABASE_PROJECT_ID="YOUR_PROJECT_REF"
```

Nesse modo:

- a landing pública fica em `/`
- a autenticação fica em `/auth`
- a aplicação protegida fica em `/app`
- o perfil autenticado é sincronizado em `public.users`
- o app carrega os workspaces disponíveis para o usuário
- o acesso é filtrado por membership e papel

## Scripts

```bash
pnpm run dev
pnpm run build
pnpm run preview
pnpm run clean
pnpm run lint
pnpm run test
pnpm run test:watch
pnpm run test:e2e
pnpm run test:e2e:headed
pnpm run supabase:check
pnpm run supabase:push-mock
```

## O que cada script faz

- `dev`: sobe o Vite em `0.0.0.0:3000`
- `build`: gera o bundle de produção em `dist/`
- `preview`: publica localmente o build gerado
- `clean`: remove a pasta `dist/`
- `lint`: roda `tsc --noEmit`
- `test`: executa a suíte do Vitest
- `test:watch`: executa Vitest em modo observação
- `test:e2e`: roda os testes Playwright
- `test:e2e:headed`: roda Playwright com browser visível
- `supabase:check`: valida conexão com o projeto e imprime um resumo do workspace existente
- `supabase:push-mock`: envia o workspace mock atual para o Supabase

## Unitários

As suítes de `Vitest` cobrem partes críticas como:

- helpers de autenticação
- regras de acesso
- modos de workspace
- repositório local
- notificações de workspace
- mutações de domínio
- cache do card de clima

Execução:

```bash
pnpm run test
```

## End-to-end

Os testes Playwright usam `.env.e2e` com:

```env
VITE_DISABLE_SUPABASE=true
VITE_WORKSPACE_BOOTSTRAP_MODE=mock
```

Isso garante um fluxo determinístico sem depender de conta compartilhada no Supabase.

Execução:

```bash
pnpm run test:e2e
```

## Schema e segurança

O schema principal está em [db/schema.sql](db/schema.sql) e organiza o sistema com foco em isolamento por workspace.

Pontos principais:

- `public.workspaces` armazena o workspace e seu slug
- `public.workspace_members` define acesso e papel por usuário
- `public.workspace_invitations` controla convites
- entidades operacionais são escopadas por `workspace_id`
- `public.settings` guarda modo do workspace, módulos e preferências
- `public.notification_reads` registra leitura por usuário
- RLS é habilitado para tabelas acessadas no browser

No banco atual, as principais áreas de dados cobertas são:

- usuários e perfis
- workspaces e memberships
- convites
- clientes
- campanhas
- conteúdos
- projetos
- etapas de projeto
- entregáveis
- tarefas
- recursos
- atividades
- configurações
- leituras de notificação

## Arquivos relevantes do banco

- [db/schema.sql](db/schema.sql): schema principal do PostgreSQL / Supabase
- [db/auth.sql](db/auth.sql): sincronização de `auth.users` para `public.users`
- [db/policies.authenticated.sql](db/policies.authenticated.sql): políticas autenticadas
- [db/schema.sqlite.sql](db/schema.sqlite.sql): referência antiga do schema SQLite

## Setup de banco

Fluxo recomendado:

1. criar o projeto no Supabase
2. aplicar o schema em `db/schema.sql`
3. aplicar `db/auth.sql`
4. revisar as políticas desejadas
5. preencher `.env`
6. validar com:

```bash
pnpm run supabase:check
```

7. se quiser popular com dados de exemplo:

```bash
pnpm run supabase:push-mock
```

## Fluxo de autenticação

Com Supabase habilitado, a aplicação:

- cria sessão por email e senha
- suporta cadastro
- suporta recuperação de senha com retorno para `/auth?mode=recovery`
- sincroniza o usuário autenticado em `public.users`
- permite atualização de nome, email, papel e avatar no perfil

## Documentação complementar

- [docs/workspace-modes-social-filmmaker-plan.md](docs/workspace-modes-social-filmmaker-plan.md)
- [docs/workspace-modes-implementation-backlog.md](docs/workspace-modes-implementation-backlog.md)

## Estado atual do produto

Hoje a Clivio já entrega:

- branding novo da Clivio aplicado no app e landing
- módulos editoriais e filmmaker no mesmo projeto
- operação por workspace com troca de contexto
- autenticação real opcional com Supabase
- persistência local para desenvolvimento rápido
- suíte básica de testes unitários e e2e

O README foi escrito para servir como visão operacional e técnica do projeto. Se a aplicação crescer, vale manter este arquivo como índice principal e mover decisões mais profundas para `docs/`.
