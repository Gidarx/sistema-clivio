# Plano de Implementacao: Modos de Workspace para Social Media e Filmmaker

## Objetivo

Expandir o produto atual, hoje focado em operacao de social media, para suportar dois perfis principais de uso:

- `social_media`
- `filmmaker`

Sem transformar o sistema em uma ferramenta generica demais. A estrategia correta e manter um `core compartilhado` e habilitar `modulos, navegação e copy` conforme o perfil do workspace.

---

## Visao do produto

### Posicionamento proposto

O produto deixa de ser apenas um painel operacional de social media e passa a ser uma plataforma de gestao criativa para:

- operacoes de social media
- produtoras e freelancers audiovisuais
- times hibridos que produzem conteudo e audiovisual

### Estrategia

Nao misturar tudo em uma unica interface.

O produto deve operar por `modo de workspace`, definido no onboarding e editavel nas configuracoes:

- `social_media`
- `filmmaker`
- `hybrid`

---

## Situacao atual do sistema

Hoje o sistema esta estruturado principalmente para social media.

### Modulos atuais

- Dashboard
- Clientes
- Conteudos
- Campanhas
- Tarefas
- Calendario
- Arquivos
- Configuracoes
- Notificacoes

### Pontos que ja servem para os dois perfis

- clientes
- tarefas
- calendario
- arquivos
- equipe/workspace
- notificacoes
- autenticacao
- permissoes por workspace

### Pontos fortemente especificos de social media

- conteudos
- campanhas
- calendario editorial
- campos como canal, legenda, publicacao, tipo de post

Conclusao: a base atual suporta a expansao, mas a navegacao, o modelo de dados e parte da linguagem precisam ser modularizados.

---

## Principios de implementacao

1. Manter um `core compartilhado`.
2. Tratar `social_media` como modo nativo inicial, sem quebrar o que ja existe.
3. Adicionar `filmmaker` como novo perfil real, nao como gambiarra em cima de `conteudos`.
4. Deixar `hybrid` para uma fase posterior, reaproveitando os dois conjuntos de modulos.
5. Evitar renomeacoes amplas logo no inicio se isso aumentar muito o risco.
6. Fazer rollout em fases pequenas, com migracoes seguras e cobertura de testes.

---

## Arquitetura funcional proposta

## Core compartilhado

Esses modulos permanecem comuns aos tres modos:

- Dashboard
- Clientes
- Tarefas
- Calendario
- Arquivos
- Equipe / membros
- Notificacoes
- Configuracoes

### Responsabilidade do core

- gestao de workspace
- autenticacao e perfis
- permissoes por papel
- clientes
- tarefas gerais
- arquivos e links
- notificacoes
- configuracoes
- atividade/historico

---

## Modos de workspace

## 1. Modo Social Media

### Objetivo

Atender agencias, social medias e times de conteudo recorrente.

### Navegacao proposta

- Dashboard
- Clientes
- Campanhas
- Conteudos
- Calendario Editorial
- Tarefas
- Arquivos
- Configuracoes

### Recursos especificos

- planejamento de conteudo
- pauta
- briefing
- copy/legenda
- data de publicacao
- canal/plataforma
- status editorial
- campanha relacionada

### Estrutura das telas

#### Dashboard

Indicadores principais:

- conteudos em producao
- conteudos atrasados
- publicacoes da semana
- campanhas ativas
- entregas por cliente
- alertas operacionais

#### Clientes

Mantem a estrutura atual com foco em:

- dados do cliente
- plano
- responsavel
- proxima entrega
- campanhas e conteudos relacionados

#### Campanhas

Mantem o conceito atual:

- objetivo
- periodo
- cliente
- responsavel
- conteudos relacionados
- status

#### Conteudos

Mantem a tela atual, com evolucoes:

- tipo de conteudo
- canal
- briefing
- caption/legenda
- prazo
- data de publicacao
- prioridade
- responsavel
- status
- aprovacao

#### Calendario Editorial

Visual orientado a:

- publicacoes
- deadlines
- pauta da semana
- visao por cliente ou canal

---

## 2. Modo Filmmaker

### Objetivo

Atender produtoras, videomakers, filmmakers independentes e times de producao audiovisual.

### Navegacao proposta

- Dashboard
- Clientes
- Projetos
- Producao
- Calendario
- Tarefas
- Arquivos
- Configuracoes

### Recursos especificos

- projeto audiovisual
- pre-producao
- roteiro
- shot list
- diaria de gravacao
- locacoes
- equipe tecnica
- equipamentos
- pos-producao
- entrega final

### Estrutura das telas

#### Dashboard

Indicadores principais:

- projetos ativos
- gravacoes agendadas
- edicoes em andamento
- entregas pendentes
- projetos atrasados
- alertas de aprovacao

#### Clientes

Quase igual ao modo social, mas com copy adaptada:

- briefing principal
- tipo de projeto
- contato
- proxima diaria ou entrega

#### Projetos

Tela central do modo filmmaker.

Cada projeto deve conter:

- cliente
- nome do projeto
- tipo de entrega
- objetivo
- briefing
- data de inicio
- data final
- responsavel
- status
- observacoes

#### Detalhe do Projeto

Abas internas sugeridas:

- Visao Geral
- Pre-producao
- Gravacao
- Pos-producao
- Entregas
- Arquivos
- Aprovacoes

#### Producao

Tela operacional do pipeline audiovisual.

Ela pode listar cards ou linhas por fase:

- roteiro
- shot list
- locacoes
- equipe
- equipamentos
- captacao
- edicao
- cor
- sound design
- entrega

#### Calendario

O calendario deixa de ser editorial e passa a aceitar:

- gravacoes
- reunioes
- aprovacoes
- prazos de edicao
- datas de entrega

---

## 3. Modo Hybrid

### Objetivo

Atender operacoes que fazem conteudo recorrente e producao audiovisual.

### Navegacao proposta

- Dashboard
- Clientes
- Projetos
- Operacao
- Calendario
- Arquivos
- Configuracoes

### Estrutura sugerida

Em vez de lotar o menu superior, criar agrupamentos:

- `Projetos`: visao ampla do trabalho por cliente
- `Operacao`: abas internas

Abas internas de `Operacao`:

- Conteudos
- Producao
- Tarefas

O modo hybrid deve entrar apenas depois de social e filmmaker estarem estabilizados.

---

## Mudancas no modelo de dados

## Ajustes em WorkspaceSettings

Adicionar em `WorkspaceSettings`:

- `workspaceMode: 'social_media' | 'filmmaker' | 'hybrid'`
- `enabledModules: string[]`
- `projectTerminology?: { campaignLabel?: string; projectLabel?: string }`

Tambem sera util adicionar preferencias de interface:

- `defaultCalendarView`
- `defaultDashboardLayout`
- `productionStages` para filmmaker

## Banco de dados

Adicionar colunas ou json em `public.settings` para suportar:

- modo do workspace
- modulos habilitados
- configuracao de estagios de producao
- taxonomias especificas por perfil

### Recomendacao

Se a equipe quiser manter flexibilidade com baixo impacto inicial, usar jsonb em `settings` para:

- `workspace_mode`
- `enabled_modules_json`
- `production_stages_json`

Se o produto ficar mais maduro e essas estruturas virarem regra de negocio forte, migrar depois para tabelas dedicadas.

---

## Novas entidades necessarias para Filmmaker

## Opcao A: evolucao incremental

Criar primeiro uma entidade nova `Project`, sem desmontar `Campaign`.

### Project

Campos sugeridos:

- `id`
- `workspaceId`
- `clientId`
- `name`
- `type`
- `description`
- `objective`
- `status`
- `startDate`
- `endDate`
- `assigneeId`
- `notes`
- `deliveryDate`
- `createdAt`
- `updatedAt`

### ProjectStage

Para pipeline de producao:

- `id`
- `workspaceId`
- `projectId`
- `stageType`
- `status`
- `startDate`
- `endDate`
- `assigneeId`
- `notes`

### ProjectDeliverable

- `id`
- `workspaceId`
- `projectId`
- `name`
- `format`
- `version`
- `status`
- `deliveryDate`
- `approvedAt`

### ProductionResource

Opcional nesta fase. Pode ser adiado se `resources` atuais forem suficientes.

Usar depois para:

- equipamentos
- locacoes
- fornecedores
- referencias de cena

## Opcao B: generalizacao mais profunda

Transformar `Campaign` em um conceito mais amplo de `Project`.

Essa opcao reduz duplicidade no futuro, mas aumenta o risco agora.

### Recomendacao

Executar primeiro a `Opcao A`.

Motivo:

- menor impacto no front atual
- menor risco de regressao
- social media continua estavel
- filmmaker entra como expansao controlada

---

## Mapeamento de modulos atuais para a nova arquitetura

## Modulos mantidos

- `Clientes`: mantido
- `Tarefas`: mantido
- `Arquivos`: mantido
- `Calendario`: mantido com comportamento adaptavel
- `Configuracoes`: mantido, com escolha de modo e modulos

## Modulos adaptados

- `Dashboard`: adaptar widgets por modo
- `Calendario`: variar labels e filtros por modo
- `Notificacoes`: variar origem e copy por modo

## Modulos especificos

### Social Media

- `Campanhas`
- `Conteudos`
- `Calendario Editorial`

### Filmmaker

- `Projetos`
- `Producao`
- `Entregas` ou aba interna no projeto

---

## Impacto no frontend

## Navegacao

Hoje a navegacao e fixa. Ela precisa passar a ser dinamica com base em `workspaceMode`.

### O que mudar

- criar um `navigation builder`
- ler o modo ativo do workspace
- renderizar menu diferente por perfil
- ajustar labels, icones e rotas visiveis

### Exemplo

#### Social Media

- `/`
- `/clientes`
- `/campanhas`
- `/conteudos`
- `/calendario`
- `/tarefas`
- `/arquivos`
- `/configuracoes`

#### Filmmaker

- `/`
- `/clientes`
- `/projetos`
- `/producao`
- `/calendario`
- `/tarefas`
- `/arquivos`
- `/configuracoes`

## Dashboard

Criar widgets por perfil.

### Social Media

- conteudos em producao
- publicacoes desta semana
- campanhas ativas
- clientes com entrega proxima

### Filmmaker

- projetos ativos
- gravacoes da semana
- edicoes em andamento
- entregas pendentes

### Hybrid

- cards compostos
- filtro rapido por tipo de operacao

## Formularios

### Social Media

Manter:

- ClientForm
- CampaignForm
- ContentForm
- TaskForm

### Filmmaker

Criar:

- ProjectForm
- ProductionStageForm
- DeliverableForm

## Componentes reutilizaveis

Reaproveitar:

- modal
- card
- empty state
- badges
- filtros
- date picker
- upload de arquivos
- notificacoes

---

## Impacto no backend e persistencia

## Banco

Criar migrations para:

1. adicionar `workspace_mode` e configs associadas em `settings`
2. criar tabelas `projects`, `project_stages`, `project_deliverables`
3. criar indices por `workspace_id`, `client_id`, `status`, `delivery_date`
4. criar RLS seguindo o mesmo modelo de permissao por workspace

## Servicos e repositorios

Adicionar suporte em:

- mappers
- repositorios
- servicos do Supabase
- fallback local/mock

## Atividade e notificacoes

Adicionar novos eventos de atividade:

- `project_created`
- `project_updated`
- `project_archived`
- `stage_updated`
- `deliverable_ready`
- `deliverable_approved`

Adicionar novas notificacoes:

- gravacao agendada
- entrega proxima
- aprovacao pendente
- etapa atrasada

---

## Permissoes

Reaproveitar a estrutura atual de papeis:

- admin
- manager
- editor
- contributor
- viewer

### Regras iniciais sugeridas para Filmmaker

- `admin`: gerencia tudo
- `manager`: gerencia projetos, etapas, equipe e entregas
- `editor`: atualiza etapas e entregas
- `contributor`: colabora em tarefas e arquivos
- `viewer`: somente leitura

As policies de `projects`, `project_stages` e `project_deliverables` devem seguir o mesmo padrao aplicado hoje nas demais entidades do workspace.

---

## Onboarding e configuracoes

## Criacao de workspace

Na criacao de um novo workspace, adicionar o passo:

`Qual perfil melhor descreve seu trabalho?`

Opcoes:

- Social Media
- Filmmaker
- Hibrido

## Configuracoes do workspace

Adicionar uma secao nova:

- `Modo do workspace`
- `Modulos habilitados`
- `Terminologia`

### Regras

- trocar o modo deve pedir confirmacao
- a troca nao deve apagar dados existentes
- alguns modulos podem ser ocultados, nao deletados

---

## Estrategia de rollout

## Fase 1: Fundacao

### Objetivo

Preparar a arquitetura sem quebrar o produto atual.

### Entregas

- adicionar `workspaceMode` em settings e tipos
- criar helpers de feature flag por modo
- tornar a navegacao dinamica
- adaptar dashboard com variacao por modo
- adicionar onboarding de modo no workspace

### Resultado esperado

O sistema continua funcionando como social media, mas ja suporta workspaces com configuracao diferente.

## Fase 2: Filmmaker minimo viavel

### Objetivo

Lancar o primeiro workspace filmmaker utilizavel.

### Entregas

- criar `Project`
- criar tela `Projetos`
- criar detalhe do projeto com abas
- criar tela `Producao`
- adaptar calendario para gravacoes e entregas
- criar formularios basicos de projeto e etapa

### Resultado esperado

Um filmmaker ja consegue organizar clientes, projetos, cronograma e pipeline de producao.

## Fase 3: Operacao audiovisual completa

### Entregas

- entregas/versionamento
- aprovacoes
- estagios configuraveis
- notificacoes especificas
- dashboard filmmaker refinado

## Fase 4: Modo hybrid

### Entregas

- combinacao de modulos
- agrupamento de navegacao
- dashboard hibrido
- filtros globais por contexto

---

## Ordem tecnica recomendada

1. Adicionar `workspaceMode` em tipos, settings, mappers e banco.
2. Criar um `navigation config` por modo.
3. Adaptar `Layout` para usar navegacao dinamica.
4. Adaptar `Dashboard` para renderizacao por modo.
5. Criar modelos e tabelas de `Project`.
6. Criar repositorio e servico de `Project`.
7. Criar pagina `Projetos`.
8. Criar detalhe do projeto com abas.
9. Criar pagina `Producao`.
10. Conectar calendario, arquivos e tarefas ao novo contexto.
11. Adicionar notificacoes e atividades especificas.
12. Implementar onboarding e configuracoes do modo.
13. Criar cobertura de testes para cada perfil.

---

## Impacto em testes

## Unitarios

Adicionar testes para:

- resolucao de navegacao por modo
- resolucao de modulos habilitados
- validacoes de Project e ProductionStage
- notificacoes por modo

## Integracao

Cobrir:

- criacao de workspace com modo
- troca de modo
- renderizacao condicional de telas
- persistencia de configuracoes

## E2E

Adicionar cenarios:

- fluxo completo de social media
- fluxo completo de filmmaker
- workspace hybrid com navegacao correta
- protecao de permissao por papel

---

## Riscos principais

1. Misturar demais os conceitos e perder clareza de produto.
2. Tentar generalizar `Campaign` cedo demais e quebrar o modulo atual.
3. Criar menu grande demais no modo hybrid.
4. Duplicar componentes sem criterio e aumentar manutencao.
5. Nao alinhar notificacoes, dashboard e calendario ao perfil do workspace.

---

## Decisoes recomendadas

1. Tratar `social_media` como baseline e nao reescrever esse fluxo agora.
2. Criar `filmmaker` como segundo perfil real.
3. Adiar `hybrid` para depois do filmmaker minimo viavel.
4. Introduzir `Project` como entidade nova, sem matar `Campaign` na primeira fase.
5. Centralizar a logica de modo em `settings`, nao em condicionais espalhadas pelo front.

---

## Checklist resumido de implementacao

### Produto

- definir nomes oficiais dos modos
- definir navegacao por perfil
- definir quais modulos pertencem a cada modo
- definir copy por perfil

### Frontend

- adicionar `workspaceMode`
- menu dinamico
- dashboard adaptativo
- novas telas de filmmaker
- onboarding e configuracoes

### Backend

- migracoes de settings
- tabelas de projetos
- RLS e indices
- mappers e repositorios

### Testes

- unitarios
- integracao
- E2E por perfil

---

## Recomendacao final

O caminho de menor risco e maior clareza e:

1. consolidar o sistema atual como `modo Social Media`
2. introduzir `workspaceMode`
3. implementar `Filmmaker` com `Projetos` e `Producao`
4. lancar `Hybrid` apenas depois que os dois fluxos estiverem estaveis

Isso preserva o que ja funciona, evita regressao no core atual e permite abrir um novo mercado sem descaracterizar o produto.
