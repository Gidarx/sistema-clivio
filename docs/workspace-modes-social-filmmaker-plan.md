# Plano de Implementação: Modos de Workspace para Social Media e Filmmaker

## Objetivo

Expandir o produto atual, hoje focado em operação de social media, para suportar dois perfis principais de uso:

- `social_media`
- `filmmaker`

Sem transformar o sistema em uma ferramenta genérica demais. A estratégia correta é manter um `core compartilhado` e habilitar `módulos, navegação e copy` conforme o perfil do workspace.

---

## Visão do produto

### Posicionamento proposto

O produto deixa de ser apenas um painel operacional de social media e passa a ser uma plataforma de gestão criativa para:

- operações de social media
- produtoras e freelancers audiovisuais
- times híbridos que produzem conteúdo e audiovisual

### Estratégia

Não misturar tudo em uma única interface.

O produto deve operar por `modo de workspace`, definido no onboarding e editável nas configurações:

- `social_media`
- `filmmaker`
- `hybrid`

---

## Situação atual do sistema

Hoje o sistema está estruturado principalmente para social media.

### Módulos atuais

- Dashboard
- Clientes
- Conteúdos
- Campanhas
- Tarefas
- Calendário
- Arquivos
- Configurações
- Notificações

### Pontos que já servem para os dois perfis

- clientes
- tarefas
- calendário
- arquivos
- equipe/workspace
- notificações
- autenticação
- permissões por workspace

### Pontos fortemente específicos de social media

- conteúdos
- campanhas
- calendário editorial
- campos como canal, legenda, publicação, tipo de post

Conclusão: a base atual suporta a expansão, mas a navegação, o modelo de dados e parte da linguagem precisam ser modularizados.

---

## Princípios de implementação

1. Manter um `core compartilhado`.
2. Tratar `social_media` como modo nativo inicial, sem quebrar o que já existe.
3. Adicionar `filmmaker` como novo perfil real, não como gambiarra em cima de `conteudos`.
4. Deixar `hybrid` para uma fase posterior, reaproveitando os dois conjuntos de módulos.
5. Evitar renomeações amplas logo no início se isso aumentar muito o risco.
6. Fazer rollout em fases pequenas, com migrações seguras e cobertura de testes.

---

## Arquitetura funcional proposta

## Core compartilhado

Esses módulos permanecem comuns aos três modos:

- Dashboard
- Clientes
- Tarefas
- Calendário
- Arquivos
- Equipe / membros
- Notificações
- Configurações

### Responsabilidade do core

- gestão de workspace
- autenticação e perfis
- permissões por papel
- clientes
- tarefas gerais
- arquivos e links
- notificações
- configurações
- atividade/histórico

---

## Modos de workspace

## 1. Modo Social Media

### Objetivo

Atender agências, social medias e times de conteúdo recorrente.

### Navegação proposta

- Dashboard
- Clientes
- Campanhas
- Conteúdos
- Calendário Editorial
- Tarefas
- Arquivos
- Configurações

### Recursos específicos

- planejamento de conteúdo
- pauta
- briefing
- copy/legenda
- data de publicação
- canal/plataforma
- status editorial
- campanha relacionada

### Estrutura das telas

#### Dashboard

Indicadores principais:

- conteúdos em produção
- conteúdos atrasados
- publicações da semana
- campanhas ativas
- entregas por cliente
- alertas operacionais

#### Clientes

Mantém a estrutura atual com foco em:

- dados do cliente
- plano
- responsável
- próxima entrega
- campanhas e conteúdos relacionados

#### Campanhas

Mantém o conceito atual:

- objetivo
- período
- cliente
- responsável
- conteúdos relacionados
- status

#### Conteúdos

Mantém a tela atual, com evoluções:

- tipo de conteúdo
- canal
- briefing
- caption/legenda
- prazo
- data de publicação
- prioridade
- responsável
- status
- aprovação

#### Calendário Editorial

Visual orientado a:

- publicações
- deadlines
- pauta da semana
- visão por cliente ou canal

---

## 2. Modo Filmmaker

### Objetivo

Atender produtoras, videomakers, filmmakers independentes e times de produção audiovisual.

### Navegação proposta

- Dashboard
- Clientes
- Projetos
- Produção
- Calendário
- Tarefas
- Arquivos
- Configurações

### Recursos específicos

- projeto audiovisual
- pré-produção
- roteiro
- shot list
- diária de gravação
- locações
- equipe técnica
- equipamentos
- pós-produção
- entrega final

### Estrutura das telas

#### Dashboard

Indicadores principais:

- projetos ativos
- gravações agendadas
- edições em andamento
- entregas pendentes
- projetos atrasados
- alertas de aprovação

#### Clientes

Quase igual ao modo social, mas com copy adaptada:

- briefing principal
- tipo de projeto
- contato
- próxima diária ou entrega

#### Projetos

Tela central do modo filmmaker.

Cada projeto deve conter:

- cliente
- nome do projeto
- tipo de entrega
- objetivo
- briefing
- data de início
- data final
- responsável
- status
- observações

#### Detalhe do Projeto

Abas internas sugeridas:

- Visão Geral
- Pré-produção
- Gravação
- Pós-produção
- Entregas
- Arquivos
- Aprovações

#### Produção

Tela operacional do pipeline audiovisual.

Ela pode listar cards ou linhas por fase:

- roteiro
- shot list
- locações
- equipe
- equipamentos
- captação
- edição
- cor
- sound design
- entrega

#### Calendário

O calendário deixa de ser editorial e passa a aceitar:

- gravações
- reuniões
- aprovações
- prazos de edição
- datas de entrega

---

## 3. Modo Hybrid

### Objetivo

Atender operações que fazem conteúdo recorrente e produção audiovisual.

### Navegação proposta

- Dashboard
- Clientes
- Projetos
- Operação
- Calendário
- Arquivos
- Configurações

### Estrutura sugerida

Em vez de lotar o menu superior, criar agrupamentos:

- `Projetos`: visão ampla do trabalho por cliente
- `Operacao`: abas internas

Abas internas de `Operacao`:

- Conteúdos
- Produção
- Tarefas

O modo hybrid deve entrar apenas depois de social e filmmaker estarem estabilizados.

---

## Mudanças no modelo de dados

## Ajustes em WorkspaceSettings

Adicionar em `WorkspaceSettings`:

- `workspaceMode: 'social_media' | 'filmmaker' | 'hybrid'`
- `enabledModules: string[]`
- `projectTerminology?: { campaignLabel?: string; projectLabel?: string }`

Também será útil adicionar preferências de interface:

- `defaultCalendarView`
- `defaultDashboardLayout`
- `productionStages` para filmmaker

## Banco de dados

Adicionar colunas ou json em `public.settings` para suportar:

- modo do workspace
- módulos habilitados
- configuração de estágios de produção
- taxonomias específicas por perfil

### Recomendação

Se a equipe quiser manter flexibilidade com baixo impacto inicial, usar jsonb em `settings` para:

- `workspace_mode`
- `enabled_modules_json`
- `production_stages_json`

Se o produto ficar mais maduro e essas estruturas virarem regra de negócio forte, migrar depois para tabelas dedicadas.

---

## Novas entidades necessárias para Filmmaker

## Opção A: evolução incremental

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

Para pipeline de produção:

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
- locações
- fornecedores
- referências de cena

## Opção B: generalização mais profunda

Transformar `Campaign` em um conceito mais amplo de `Project`.

Essa opção reduz duplicidade no futuro, mas aumenta o risco agora.

### Recomendação

Executar primeiro a `Opcao A`.

Motivo:

- menor impacto no front atual
- menor risco de regressão
- social media continua estável
- filmmaker entra como expansão controlada

---

## Mapeamento de módulos atuais para a nova arquitetura

## Módulos mantidos

- `Clientes`: mantido
- `Tarefas`: mantido
- `Arquivos`: mantido
- `Calendario`: mantido com comportamento adaptável
- `Configuracoes`: mantido, com escolha de modo e módulos

## Módulos adaptados

- `Dashboard`: adaptar widgets por modo
- `Calendario`: variar labels e filtros por modo
- `Notificacoes`: variar origem e copy por modo

## Módulos específicos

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

## Navegação

Hoje a navegação é fixa. Ela precisa passar a ser dinâmica com base em `workspaceMode`.

### O que mudar

- criar um `navigation builder`
- ler o modo ativo do workspace
- renderizar menu diferente por perfil
- ajustar labels, ícones e rotas visíveis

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

- conteúdos em produção
- publicações desta semana
- campanhas ativas
- clientes com entrega próxima

### Filmmaker

- projetos ativos
- gravações da semana
- edições em andamento
- entregas pendentes

### Hybrid

- cards compostos
- filtro rápido por tipo de operação

## Formulários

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
- notificações

---

## Impacto no backend e persistência

## Banco

Criar migrations para:

1. adicionar `workspace_mode` e configs associadas em `settings`
2. criar tabelas `projects`, `project_stages`, `project_deliverables`
3. criar índices por `workspace_id`, `client_id`, `status`, `delivery_date`
4. criar RLS seguindo o mesmo modelo de permissão por workspace

## Serviços e repositórios

Adicionar suporte em:

- mappers
- repositórios
- serviços do Supabase
- fallback local/mock

## Atividade e notificações

Adicionar novos eventos de atividade:

- `project_created`
- `project_updated`
- `project_archived`
- `stage_updated`
- `deliverable_ready`
- `deliverable_approved`

Adicionar novas notificações:

- gravação agendada
- entrega próxima
- aprovação pendente
- etapa atrasada

---

## Permissões

Reaproveitar a estrutura atual de papéis:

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

As policies de `projects`, `project_stages` e `project_deliverables` devem seguir o mesmo padrão aplicado hoje nas demais entidades do workspace.

---

## Onboarding e configurações

## Criação de workspace

Na criação de um novo workspace, adicionar o passo:

`Qual perfil melhor descreve seu trabalho?`

Opções:

- Social Media
- Filmmaker
- Híbrido

## Configurações do workspace

Adicionar uma seção nova:

- `Modo do workspace`
- `Modulos habilitados`
- `Terminologia`

### Regras

- trocar o modo deve pedir confirmação
- a troca não deve apagar dados existentes
- alguns módulos podem ser ocultados, não deletados

---

## Estratégia de rollout

## Fase 1: Fundação

### Objetivo

Preparar a arquitetura sem quebrar o produto atual.

### Entregas

- adicionar `workspaceMode` em settings e tipos
- criar helpers de feature flag por modo
- tornar a navegação dinâmica
- adaptar dashboard com variação por modo
- adicionar onboarding de modo no workspace

### Resultado esperado

O sistema continua funcionando como social media, mas já suporta workspaces com configuração diferente.

## Fase 2: Filmmaker mínimo viável

### Objetivo

Lançar o primeiro workspace filmmaker utilizável.

### Entregas

- criar `Project`
- criar tela `Projetos`
- criar detalhe do projeto com abas
- criar tela `Producao`
- adaptar calendário para gravações e entregas
- criar formulários básicos de projeto e etapa

### Resultado esperado

Um filmmaker já consegue organizar clientes, projetos, cronograma e pipeline de produção.

## Fase 3: Operação audiovisual completa

### Entregas

- entregas/versionamento
- aprovações
- estágios configuráveis
- notificações específicas
- dashboard filmmaker refinado

## Fase 4: Modo hybrid

### Entregas

- combinação de módulos
- agrupamento de navegação
- dashboard híbrido
- filtros globais por contexto

---

## Ordem técnica recomendada

1. Adicionar `workspaceMode` em tipos, settings, mappers e banco.
2. Criar um `navigation config` por modo.
3. Adaptar `Layout` para usar navegação dinâmica.
4. Adaptar `Dashboard` para renderização por modo.
5. Criar modelos e tabelas de `Project`.
6. Criar repositório e serviço de `Project`.
7. Criar página `Projetos`.
8. Criar detalhe do projeto com abas.
9. Criar página `Producao`.
10. Conectar calendário, arquivos e tarefas ao novo contexto.
11. Adicionar notificações e atividades específicas.
12. Implementar onboarding e configurações do modo.
13. Criar cobertura de testes para cada perfil.

---

## Impacto em testes

## Unitários

Adicionar testes para:

- resolução de navegação por modo
- resolução de módulos habilitados
- validações de Project e ProductionStage
- notificações por modo

## Integração

Cobrir:

- criação de workspace com modo
- troca de modo
- renderização condicional de telas
- persistência de configurações

## E2E

Adicionar cenários:

- fluxo completo de social media
- fluxo completo de filmmaker
- workspace hybrid com navegação correta
- proteção de permissão por papel

---

## Riscos principais

1. Misturar demais os conceitos e perder clareza de produto.
2. Tentar generalizar `Campaign` cedo demais e quebrar o módulo atual.
3. Criar menu grande demais no modo hybrid.
4. Duplicar componentes sem critério e aumentar manutenção.
5. Não alinhar notificações, dashboard e calendário ao perfil do workspace.

---

## Decisões recomendadas

1. Tratar `social_media` como baseline e não reescrever esse fluxo agora.
2. Criar `filmmaker` como segundo perfil real.
3. Adiar `hybrid` para depois do filmmaker mínimo viável.
4. Introduzir `Project` como entidade nova, sem matar `Campaign` na primeira fase.
5. Centralizar a lógica de modo em `settings`, não em condicionais espalhadas pelo front.

---

## Checklist resumido de implementação

### Produto

- definir nomes oficiais dos modos
- definir navegação por perfil
- definir quais módulos pertencem a cada modo
- definir copy por perfil

### Frontend

- adicionar `workspaceMode`
- menu dinamico
- dashboard adaptativo
- novas telas de filmmaker
- onboarding e configurações

### Backend

- migrações de settings
- tabelas de projetos
- RLS e índices
- mappers e repositórios

### Testes

- unitários
- integração
- E2E por perfil

---

## Recomendação final

O caminho de menor risco e maior clareza e:

1. consolidar o sistema atual como `modo Social Media`
2. introduzir `workspaceMode`
3. implementar `Filmmaker` com `Projetos` e `Producao`
4. lançar `Hybrid` apenas depois que os dois fluxos estiverem estáveis

Isso preserva o que já funciona, evita regressão no core atual e permite abrir um novo mercado sem descaracterizar o produto.
