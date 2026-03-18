# Backlog de Implementação: Social Media + Filmmaker

## Objetivo

Traduzir o plano de modos de workspace em um backlog prático, com ordem de execução, impacto técnico e critério de aceite.

Este documento parte da arquitetura atual do projeto e organiza o trabalho para expandir o sistema sem quebrar o fluxo existente de social media.

Documento base relacionado:

- `docs/workspace-modes-social-filmmaker-plan.md`

---

## Resultado esperado

Ao final da implementação, o produto deve:

- suportar workspaces com modo `social_media`
- suportar workspaces com modo `filmmaker`
- preservar o fluxo atual de social media
- adaptar navegação, dashboard, calendário e copy por perfil
- oferecer um primeiro fluxo operacional de filmmaker baseado em `Projetos` e `Producao`

O modo `hybrid` fica previsto, mas não precisa ser entregue no primeiro ciclo.

---

## Escopo recomendado do primeiro ciclo

## Dentro do escopo

- `workspaceMode` persistido em settings
- onboarding com escolha de perfil
- navegação dinâmica por modo
- dashboard com variação por perfil
- entidade `Project`
- página `Projetos`
- página `Producao`
- calendário adaptado para filmmaker
- notificações e atividade básicas para filmmaker
- testes de regressão para social media e testes básicos do novo fluxo filmmaker

## Fora do escopo do primeiro ciclo

- modo `hybrid` completo
- versionamento sofisticado de entregas
- gestão detalhada de equipamentos
- folha de diária completa
- módulo financeiro
- app mobile

---

## Mapa de épicos

- `EPIC-01` Fundação de modos de workspace
- `EPIC-02` Navegação e IA de interface por perfil
- `EPIC-03` Dashboard adaptativo por modo
- `EPIC-04` Domínio e persistência de filmmaker
- `EPIC-05` Telas de filmmaker
- `EPIC-06` Integração de calendário, tarefas, arquivos e notificações
- `EPIC-07` Onboarding e configurações do workspace
- `EPIC-08` Testes, rollout e endurecimento

---

## EPIC-01 Fundação de modos de workspace

### Objetivo

Adicionar a noção formal de modo do workspace no domínio, settings e persistência.

### Tarefas

#### `TASK-01.01` Adicionar tipos de modo do workspace

Arquivos alvo:

- `src/types/index.ts`

Entregas:

- criar tipo `WorkspaceMode = 'social_media' | 'filmmaker' | 'hybrid'`
- adicionar `workspaceMode` em `WorkspaceSettings`
- adicionar `enabledModules` em `WorkspaceSettings`

Critério de aceite:

- o front compila com os novos tipos
- o `WorkspaceSettings` passa a descrever o perfil do workspace

#### `TASK-01.02` Persistir modo do workspace em settings

Arquivos alvo:

- `db/schema.sql`
- `db/migrations/...`
- `src/data/supabase/workspaceMappers.ts`
- `src/data/supabase/workspaceService.ts`
- `src/data/workspaceRepository.ts`

Entregas:

- adicionar `workspace_mode` no banco
- adicionar `enabled_modules_json`
- mapear ida e volta entre banco, local mock e estado da aplicacao

Critério de aceite:

- novos workspaces salvam o modo corretamente
- leitura do workspace retorna o modo configurado
- fallback local/mock se comporta igual ao Supabase

#### `TASK-01.03` Criar helpers de feature flags por modo

Arquivos alvo:

- `src/utils/`
- `src/domain/`

Entregas:

- helper para resolver módulos habilitados por `workspaceMode`
- helper para checar visibilidade de rotas e telas
- helper para labels por perfil

Critério de aceite:

- a lógica não fica espalhada em condicionais avulsas
- o sistema consegue responder perguntas como:
  - este workspace vê `Campanhas`?
  - este workspace vê `Projetos`?
  - este calendário é editorial ou de produção?

### Dependências

- nenhuma

---

## EPIC-02 Navegação e IA de interface por perfil

### Objetivo

Fazer o sistema renderizar menus, rotas e rótulos conforme o perfil do workspace.

### Tarefas

#### `TASK-02.01` Criar configuração central de navegação

Arquivos alvo:

- `src/components/layout/Layout.tsx`
- novo arquivo sugerido: `src/config/workspaceNavigation.ts`

Entregas:

- remover lista fixa de itens do header
- construir navegação por `workspaceMode`
- permitir ícones, labels e paths por perfil

Critério de aceite:

- `social_media` mostra `Campanhas` e `Conteudos`
- `filmmaker` mostra `Projetos` e `Producao`
- `hybrid` pode ser preparado com lista combinada simplificada

#### `TASK-02.02` Proteger rotas por módulo habilitado

Arquivos alvo:

- `src/App.tsx`
- possível helper novo em `src/utils/`

Entregas:

- rotas de social media não aparecem para filmmaker
- rotas de filmmaker não aparecem para social media
- fallback claro para rota não disponivel

Critério de aceite:

- o usuário não acessa módulo desligado via URL direta

#### `TASK-02.03` Ajustar labels globais por perfil

Arquivos alvo:

- `src/utils/format.ts`
- `src/components/layout/`
- `src/pages/`

Entregas:

- abstrair labels que mudam de acordo com o perfil
- evitar hardcode de nomenclatura de social media em telas compartilhadas

Critério de aceite:

- telas compartilhadas usam a terminologia correta do modo ativo

### Dependências

- `EPIC-01`

---

## EPIC-03 Dashboard adaptativo por modo

### Objetivo

Trocar o dashboard único por uma estrutura orientada ao tipo de operação do workspace.

### Tarefas

#### `TASK-03.01` Refatorar dashboard em seções por modo

Arquivos alvo:

- `src/pages/Dashboard.tsx`
- novos arquivos sugeridos:
  - `src/components/dashboard/SocialMediaDashboard.tsx`
  - `src/components/dashboard/FilmmakerDashboard.tsx`

Entregas:

- extrair o dashboard atual de social media
- criar dashboard específico para filmmaker
- deixar `Dashboard.tsx` como roteador de modo

Critério de aceite:

- social media continua com sua leitura atual
- filmmaker recebe indicadores coerentes com produção audiovisual

#### `TASK-03.02` Definir métricas de filmmaker

Arquivos alvo:

- `src/utils/workspace.ts`
- possível novo arquivo em `src/domain/`

Entregas:

- métricas de projetos ativos
- etapas atrasadas
- gravações da semana
- entregas pendentes

Critério de aceite:

- dashboard filmmaker não depende de campos de conteúdo/publicação

### Dependências

- `EPIC-01`
- `EPIC-04`

---

## EPIC-04 Domínio e persistência de filmmaker

### Objetivo

Adicionar o novo modelo de dados de filmmaker sem quebrar `Campaign` e `Content`.

### Estratégia

Criar `Project` como entidade nova e separada do módulo atual de `Campaign`.

### Tarefas

#### `TASK-04.01` Adicionar tipos de `Project`

Arquivos alvo:

- `src/types/index.ts`

Entregas:

- criar `Project`
- criar `ProjectStatus`
- criar `ProductionStage`
- criar `ProductionStageStatus`
- criar `ProjectDeliverable` se entrar no primeiro ciclo

Critério de aceite:

- tipos cobrem minimamente o fluxo filmmaker

#### `TASK-04.02` Criar tabelas e RLS

Arquivos alvo:

- `db/schema.sql`
- `db/migrations/...`

Entregas:

- tabela `projects`
- tabela `project_stages`
- opcionalmente `project_deliverables`
- índices por workspace, status, cliente e datas
- policies de leitura e escrita seguindo o padrão já usado no workspace

Critério de aceite:

- `viewer` continua somente leitura
- papéis autorizados conseguem CRUD nas entidades novas

#### `TASK-04.03` Criar mappers e serviços

Arquivos alvo:

- `src/data/supabase/workspaceMappers.ts`
- `src/data/supabase/workspaceService.ts`
- `src/data/workspaceRepository.ts`
- possíveis testes em `src/data/*.test.ts`

Entregas:

- suporte a carregar e persistir projetos e etapas
- suporte a mock/local mode

Critério de aceite:

- os dados aparecem corretamente tanto em ambiente Supabase quanto em fallback local

#### `TASK-04.04` Adicionar mutacoes e validações de domínio

Arquivos alvo:

- `src/domain/workspaceMutations.ts`
- `src/domain/workspaceValidation.ts`

Entregas:

- criar, editar, arquivar projeto
- criar, editar, mover etapa
- validações de datas, cliente e campos obrigatorios

Critério de aceite:

- regras invalidas sao bloqueadas antes da persistência

### Dependências

- `EPIC-01`

---

## EPIC-05 Telas de filmmaker

### Objetivo

Entregar o primeiro conjunto de telas reais do perfil filmmaker.

### Tarefas

#### `TASK-05.01` Criar página `Projetos`

Arquivos alvo:

- novo arquivo: `src/pages/Projetos.tsx`
- novo formulário: `src/components/forms/ProjectForm.tsx`

Entregas:

- listagem de projetos
- filtros por cliente, status, período e responsável
- criação e edição de projeto

Critério de aceite:

- um workspace filmmaker consegue abrir, criar e editar projetos

#### `TASK-05.02` Criar detalhe de projeto com abas

Arquivos alvo:

- novo componente: `src/components/projects/ProjectDetailsSidebar.tsx` ou equivalente

Entregas:

- abas:
  - visão geral
  - pré-produção
  - gravação
  - pós-produção
  - arquivos

Critério de aceite:

- o usuário consegue navegar pelo projeto sem sair para várias telas soltas

#### `TASK-05.03` Criar página `Producao`

Arquivos alvo:

- novo arquivo: `src/pages/Producao.tsx`
- novo formulário: `src/components/forms/ProductionStageForm.tsx`

Entregas:

- visão operacional por etapas
- colunas ou filas por fase
- atualizacao de status de etapa

Critério de aceite:

- o time consegue acompanhar gargalos de produção em uma tela dedicada

#### `TASK-05.04` Registrar rotas novas

Arquivos alvo:

- `src/App.tsx`

Entregas:

- novas rotas `/projetos`
- novas rotas `/producao`
- comportamento condicionado ao modo de workspace

Critério de aceite:

- filmmaker acessa as telas novas pelo header e por URL

### Dependências

- `EPIC-02`
- `EPIC-04`

---

## EPIC-06 Integração de calendário, tarefas, arquivos e notificações

### Objetivo

Conectar o novo domínio filmmaker aos módulos compartilhados.

### Tarefas

#### `TASK-06.01` Adaptar calendário por modo

Arquivos alvo:

- `src/pages/Calendario.tsx`
- `src/utils/format.ts`
- `src/utils/workspace.ts`

Entregas:

- no modo social: foco editorial
- no modo filmmaker: foco em gravações, aprovações e entregas

Critério de aceite:

- o calendário mostra eventos coerentes com o perfil do workspace

#### `TASK-06.02` Integrar tarefas a `Project`

Arquivos alvo:

- `src/types/index.ts`
- `src/pages/Tarefas.tsx`
- `src/domain/`
- `db/schema.sql`

Entregas:

- permitir tarefas relacionadas a projeto
- filtros por projeto no modo filmmaker

Critério de aceite:

- tarefas podem apontar para projeto sem quebrar conteúdos e campanhas atuais

#### `TASK-06.03` Integrar arquivos a `Project`

Arquivos alvo:

- `src/types/index.ts`
- `src/pages/Arquivos.tsx`
- `src/data/`
- `db/schema.sql`

Entregas:

- permitir anexos e links em projetos
- filtros por projeto

Critério de aceite:

- arquivos de projeto aparecem no lugar correto

#### `TASK-06.04` Integrar atividades e notificações

Arquivos alvo:

- `src/domain/workspaceNotifications.ts`
- `src/context/AppContext.tsx`
- `src/types/index.ts`
- `db/schema.sql`

Entregas:

- novas activities:
  - project_created
  - project_updated
  - stage_updated
  - deliverable_ready
- novas notificações:
  - gravação próxima
  - etapa atrasada
  - entrega pendente
  - aprovação pendente

Critério de aceite:

- o sino de notificações reflete eventos de filmmaker

### Dependências

- `EPIC-04`
- `EPIC-05`

---

## EPIC-07 Onboarding e configurações do workspace

### Objetivo

Permitir escolher e alterar o perfil do workspace de maneira segura.

### Tarefas

#### `TASK-07.01` Adicionar escolha de modo na criação de workspace

Arquivos alvo:

- `src/pages/Configuracoes.tsx`
- `src/context/AppContext.tsx`
- `src/data/`

Entregas:

- criação de workspace com seletor de perfil
- valor padrão `social_media` para preservar o comportamento atual

Critério de aceite:

- novos workspaces saem configurados com o modo certo

#### `TASK-07.02` Adicionar seção `Modo do workspace`

Arquivos alvo:

- `src/pages/Configuracoes.tsx`

Entregas:

- visualizar modo atual
- editar modo
- mostrar módulos habilitados
- pedir confirmação para mudança de perfil

Critério de aceite:

- troca de modo não apaga dados
- troca de modo atualiza navegação e dashboard

#### `TASK-07.03` Customização de módulos

Arquivos alvo:

- `src/pages/Configuracoes.tsx`
- `src/utils/`

Entregas:

- habilitar/desabilitar módulos visíveis
- travar desativações invalidas quando houver dependência forte

Critério de aceite:

- configurações do workspace controlam a experiência sem corromper dados

### Dependências

- `EPIC-01`
- `EPIC-02`

---

## EPIC-08 Testes, rollout e endurecimento

### Objetivo

Garantir que a expansão não cause regressão no produto atual.

### Tarefas

#### `TASK-08.01` Cobertura unitária

Arquivos alvo:

- `src/domain/*.test.ts`
- `src/data/*.test.ts`
- `src/utils/*.test.ts`

Cobertura mínima:

- resolução de modo do workspace
- feature flags de navegação
- validações de projeto
- serialização dos novos settings
- notificações por modo

#### `TASK-08.02` Cobertura E2E social media

Arquivos alvo:

- `e2e/`

Entregas:

- garantir que o fluxo atual segue funcional em `social_media`

Fluxos mínimos:

- abrir dashboard
- navegar em clientes, campanhas, conteúdos
- criar ou editar item básico

#### `TASK-08.03` Cobertura E2E filmmaker

Arquivos alvo:

- `e2e/`

Entregas:

- criar workspace filmmaker
- abrir `Projetos`
- criar projeto
- mover etapa de produção
- verificar calendário ou notificação básica

#### `TASK-08.04` Rollout gradual

Entregas:

- liberar primeiro apenas o modo `social_media` com a nova arquitetura
- liberar `filmmaker` atrás de configuração ou workspace novo
- monitorar erros e regressão antes de abrir para todos

### Dependências

- todos os épicos anteriores

---

## Sequenciamento recomendado

## Fase A - Fundação

- `EPIC-01`
- `EPIC-02`
- `EPIC-07` parcial

Meta:

- sistema entende `workspaceMode`
- navegação e configuração reagem a isso

## Fase B - Domínio filmmaker

- `EPIC-04`

Meta:

- banco e repositórios suportam `Project`

## Fase C - UI filmmaker mínima

- `EPIC-05`
- `EPIC-06` parcial

Meta:

- filmmaker já consegue usar o sistema

## Fase D - Endurecimento

- `EPIC-03`
- `EPIC-06` restante
- `EPIC-08`

Meta:

- experiência refinada, com testes e observabilidade

---

## Matriz de arquivos mais impactados

## Frontend

- `src/App.tsx`
- `src/types/index.ts`
- `src/context/AppContext.tsx`
- `src/components/layout/Layout.tsx`
- `src/pages/Dashboard.tsx`
- `src/pages/Calendario.tsx`
- `src/pages/Tarefas.tsx`
- `src/pages/Arquivos.tsx`
- `src/pages/Configuracoes.tsx`
- `src/utils/format.ts`
- `src/utils/workspace.ts`
- `src/domain/workspaceMutations.ts`
- `src/domain/workspaceValidation.ts`
- `src/domain/workspaceNotifications.ts`
- `src/data/workspaceRepository.ts`
- `src/data/supabase/workspaceService.ts`
- `src/data/supabase/workspaceMappers.ts`

## Novos arquivos prováveis

- `src/config/workspaceNavigation.ts`
- `src/utils/workspaceMode.ts`
- `src/pages/Projetos.tsx`
- `src/pages/Producao.tsx`
- `src/components/forms/ProjectForm.tsx`
- `src/components/forms/ProductionStageForm.tsx`
- `src/components/projects/ProjectDetailsSidebar.tsx`
- `src/components/dashboard/SocialMediaDashboard.tsx`
- `src/components/dashboard/FilmmakerDashboard.tsx`

## Banco

- `db/schema.sql`
- `db/migrations/...`

## Testes

- `e2e/...`
- `src/**/*.test.ts`

---

## Critérios de pronto para o primeiro release filmmaker

- workspace pode ser criado como `filmmaker`
- header mostra navegação correta
- `Projetos` funciona com CRUD básico
- `Producao` funciona com etapas e status
- calendário mostra eventos relevantes de filmmaker
- tarefas e arquivos podem ser ligados a projetos
- notificações básicas do fluxo filmmaker aparecem
- o fluxo atual de social media continua funcionando
- build, lint, unitários e E2E principais passam

---

## Riscos de implementação

### Risco 1

Generalizar cedo demais o domínio e travar a entrega.

Mitigação:

- manter `Campaign` intacto no primeiro ciclo
- introduzir `Project` como domínio paralelo

### Risco 2

Espalhar condicionais de `workspaceMode` em várias telas.

Mitigação:

- centralizar em helpers e configs

### Risco 3

Quebrar o fluxo atual de social media durante a expansão.

Mitigação:

- manter `social_media` como padrão
- cobrir regressão com E2E

### Risco 4

Criar uma UX confusa no modo hybrid.

Mitigação:

- adiar o hybrid completo ate o filmmaker estar estabilizado

---

## Recomendação operacional

Se a equipe for pequena, a melhor divisão prática é:

### Sprint 1

- `EPIC-01`
- `EPIC-02`
- `EPIC-07` parcial

### Sprint 2

- `EPIC-04`

### Sprint 3

- `EPIC-05`
- `EPIC-06` parcial

### Sprint 4

- `EPIC-03`
- `EPIC-06` restante
- `EPIC-08`

---

## Próximo documento recomendado

Depois deste backlog, o próximo artefato útil e uma especificação técnica com:

- schema exato das novas tabelas
- tipos TypeScript finais
- fluxos de tela
- migrações SQL
- contratos do repositório

Esse deve ser o documento que guia a implementação de código.
