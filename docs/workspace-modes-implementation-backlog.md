# Backlog de Implementacao: Social Media + Filmmaker

## Objetivo

Traduzir o plano de modos de workspace em um backlog pratico, com ordem de execucao, impacto tecnico e criterio de aceite.

Este documento parte da arquitetura atual do projeto e organiza o trabalho para expandir o sistema sem quebrar o fluxo existente de social media.

Documento base relacionado:

- `docs/workspace-modes-social-filmmaker-plan.md`

---

## Resultado esperado

Ao final da implementacao, o produto deve:

- suportar workspaces com modo `social_media`
- suportar workspaces com modo `filmmaker`
- preservar o fluxo atual de social media
- adaptar navegacao, dashboard, calendario e copy por perfil
- oferecer um primeiro fluxo operacional de filmmaker baseado em `Projetos` e `Producao`

O modo `hybrid` fica previsto, mas nao precisa ser entregue no primeiro ciclo.

---

## Escopo recomendado do primeiro ciclo

## Dentro do escopo

- `workspaceMode` persistido em settings
- onboarding com escolha de perfil
- navegacao dinamica por modo
- dashboard com variacao por perfil
- entidade `Project`
- pagina `Projetos`
- pagina `Producao`
- calendario adaptado para filmmaker
- notificacoes e atividade basicas para filmmaker
- testes de regressao para social media e testes basicos do novo fluxo filmmaker

## Fora do escopo do primeiro ciclo

- modo `hybrid` completo
- versionamento sofisticado de entregas
- gestao detalhada de equipamentos
- folha de diaria completa
- modulo financeiro
- app mobile

---

## Mapa de epicos

- `EPIC-01` Fundacao de modos de workspace
- `EPIC-02` Navegacao e IA de interface por perfil
- `EPIC-03` Dashboard adaptativo por modo
- `EPIC-04` Dominio e persistencia de filmmaker
- `EPIC-05` Telas de filmmaker
- `EPIC-06` Integracao de calendario, tarefas, arquivos e notificacoes
- `EPIC-07` Onboarding e configuracoes do workspace
- `EPIC-08` Testes, rollout e endurecimento

---

## EPIC-01 Fundacao de modos de workspace

### Objetivo

Adicionar a nocao formal de modo do workspace no dominio, settings e persistencia.

### Tarefas

#### `TASK-01.01` Adicionar tipos de modo do workspace

Arquivos alvo:

- `src/types/index.ts`

Entregas:

- criar tipo `WorkspaceMode = 'social_media' | 'filmmaker' | 'hybrid'`
- adicionar `workspaceMode` em `WorkspaceSettings`
- adicionar `enabledModules` em `WorkspaceSettings`

Criterio de aceite:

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

Criterio de aceite:

- novos workspaces salvam o modo corretamente
- leitura do workspace retorna o modo configurado
- fallback local/mock se comporta igual ao Supabase

#### `TASK-01.03` Criar helpers de feature flags por modo

Arquivos alvo:

- `src/utils/`
- `src/domain/`

Entregas:

- helper para resolver modulos habilitados por `workspaceMode`
- helper para checar visibilidade de rotas e telas
- helper para labels por perfil

Criterio de aceite:

- a logica nao fica espalhada em condicionais avulsas
- o sistema consegue responder perguntas como:
  - este workspace ve `Campanhas`?
  - este workspace ve `Projetos`?
  - este calendario e editorial ou de producao?

### Dependencias

- nenhuma

---

## EPIC-02 Navegacao e IA de interface por perfil

### Objetivo

Fazer o sistema renderizar menus, rotas e rotulos conforme o perfil do workspace.

### Tarefas

#### `TASK-02.01` Criar configuracao central de navegacao

Arquivos alvo:

- `src/components/layout/Layout.tsx`
- novo arquivo sugerido: `src/config/workspaceNavigation.ts`

Entregas:

- remover lista fixa de itens do header
- construir navegacao por `workspaceMode`
- permitir icones, labels e paths por perfil

Criterio de aceite:

- `social_media` mostra `Campanhas` e `Conteudos`
- `filmmaker` mostra `Projetos` e `Producao`
- `hybrid` pode ser preparado com lista combinada simplificada

#### `TASK-02.02` Proteger rotas por modulo habilitado

Arquivos alvo:

- `src/App.tsx`
- possivel helper novo em `src/utils/`

Entregas:

- rotas de social media nao aparecem para filmmaker
- rotas de filmmaker nao aparecem para social media
- fallback claro para rota nao disponivel

Criterio de aceite:

- o usuario nao acessa modulo desligado via URL direta

#### `TASK-02.03` Ajustar labels globais por perfil

Arquivos alvo:

- `src/utils/format.ts`
- `src/components/layout/`
- `src/pages/`

Entregas:

- abstrair labels que mudam de acordo com o perfil
- evitar hardcode de nomenclatura de social media em telas compartilhadas

Criterio de aceite:

- telas compartilhadas usam a terminologia correta do modo ativo

### Dependencias

- `EPIC-01`

---

## EPIC-03 Dashboard adaptativo por modo

### Objetivo

Trocar o dashboard unico por uma estrutura orientada ao tipo de operacao do workspace.

### Tarefas

#### `TASK-03.01` Refatorar dashboard em seções por modo

Arquivos alvo:

- `src/pages/Dashboard.tsx`
- novos arquivos sugeridos:
  - `src/components/dashboard/SocialMediaDashboard.tsx`
  - `src/components/dashboard/FilmmakerDashboard.tsx`

Entregas:

- extrair o dashboard atual de social media
- criar dashboard especifico para filmmaker
- deixar `Dashboard.tsx` como roteador de modo

Criterio de aceite:

- social media continua com sua leitura atual
- filmmaker recebe indicadores coerentes com producao audiovisual

#### `TASK-03.02` Definir metricas de filmmaker

Arquivos alvo:

- `src/utils/workspace.ts`
- possivel novo arquivo em `src/domain/`

Entregas:

- metricas de projetos ativos
- etapas atrasadas
- gravacoes da semana
- entregas pendentes

Criterio de aceite:

- dashboard filmmaker nao depende de campos de conteudo/publicacao

### Dependencias

- `EPIC-01`
- `EPIC-04`

---

## EPIC-04 Dominio e persistencia de filmmaker

### Objetivo

Adicionar o novo modelo de dados de filmmaker sem quebrar `Campaign` e `Content`.

### Estrategia

Criar `Project` como entidade nova e separada do modulo atual de `Campaign`.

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

Criterio de aceite:

- tipos cobrem minimamente o fluxo filmmaker

#### `TASK-04.02` Criar tabelas e RLS

Arquivos alvo:

- `db/schema.sql`
- `db/migrations/...`

Entregas:

- tabela `projects`
- tabela `project_stages`
- opcionalmente `project_deliverables`
- indices por workspace, status, cliente e datas
- policies de leitura e escrita seguindo o padrao ja usado no workspace

Criterio de aceite:

- `viewer` continua somente leitura
- papeis autorizados conseguem CRUD nas entidades novas

#### `TASK-04.03` Criar mappers e servicos

Arquivos alvo:

- `src/data/supabase/workspaceMappers.ts`
- `src/data/supabase/workspaceService.ts`
- `src/data/workspaceRepository.ts`
- possiveis testes em `src/data/*.test.ts`

Entregas:

- suporte a carregar e persistir projetos e etapas
- suporte a mock/local mode

Criterio de aceite:

- os dados aparecem corretamente tanto em ambiente Supabase quanto em fallback local

#### `TASK-04.04` Adicionar mutacoes e validacoes de dominio

Arquivos alvo:

- `src/domain/workspaceMutations.ts`
- `src/domain/workspaceValidation.ts`

Entregas:

- criar, editar, arquivar projeto
- criar, editar, mover etapa
- validacoes de datas, cliente e campos obrigatorios

Criterio de aceite:

- regras invalidas sao bloqueadas antes da persistencia

### Dependencias

- `EPIC-01`

---

## EPIC-05 Telas de filmmaker

### Objetivo

Entregar o primeiro conjunto de telas reais do perfil filmmaker.

### Tarefas

#### `TASK-05.01` Criar pagina `Projetos`

Arquivos alvo:

- novo arquivo: `src/pages/Projetos.tsx`
- novo formulario: `src/components/forms/ProjectForm.tsx`

Entregas:

- listagem de projetos
- filtros por cliente, status, periodo e responsavel
- criacao e edicao de projeto

Criterio de aceite:

- um workspace filmmaker consegue abrir, criar e editar projetos

#### `TASK-05.02` Criar detalhe de projeto com abas

Arquivos alvo:

- novo componente: `src/components/projects/ProjectDetailsSidebar.tsx` ou equivalente

Entregas:

- abas:
  - visao geral
  - pre-producao
  - gravacao
  - pos-producao
  - arquivos

Criterio de aceite:

- o usuario consegue navegar pelo projeto sem sair para varias telas soltas

#### `TASK-05.03` Criar pagina `Producao`

Arquivos alvo:

- novo arquivo: `src/pages/Producao.tsx`
- novo formulario: `src/components/forms/ProductionStageForm.tsx`

Entregas:

- visao operacional por etapas
- colunas ou filas por fase
- atualizacao de status de etapa

Criterio de aceite:

- o time consegue acompanhar gargalos de producao em uma tela dedicada

#### `TASK-05.04` Registrar rotas novas

Arquivos alvo:

- `src/App.tsx`

Entregas:

- novas rotas `/projetos`
- novas rotas `/producao`
- comportamento condicionado ao modo de workspace

Criterio de aceite:

- filmmaker acessa as telas novas pelo header e por URL

### Dependencias

- `EPIC-02`
- `EPIC-04`

---

## EPIC-06 Integracao de calendario, tarefas, arquivos e notificacoes

### Objetivo

Conectar o novo dominio filmmaker aos modulos compartilhados.

### Tarefas

#### `TASK-06.01` Adaptar calendario por modo

Arquivos alvo:

- `src/pages/Calendario.tsx`
- `src/utils/format.ts`
- `src/utils/workspace.ts`

Entregas:

- no modo social: foco editorial
- no modo filmmaker: foco em gravacoes, aprovacoes e entregas

Criterio de aceite:

- o calendario mostra eventos coerentes com o perfil do workspace

#### `TASK-06.02` Integrar tarefas a `Project`

Arquivos alvo:

- `src/types/index.ts`
- `src/pages/Tarefas.tsx`
- `src/domain/`
- `db/schema.sql`

Entregas:

- permitir tarefas relacionadas a projeto
- filtros por projeto no modo filmmaker

Criterio de aceite:

- tarefas podem apontar para projeto sem quebrar conteudos e campanhas atuais

#### `TASK-06.03` Integrar arquivos a `Project`

Arquivos alvo:

- `src/types/index.ts`
- `src/pages/Arquivos.tsx`
- `src/data/`
- `db/schema.sql`

Entregas:

- permitir anexos e links em projetos
- filtros por projeto

Criterio de aceite:

- arquivos de projeto aparecem no lugar correto

#### `TASK-06.04` Integrar atividades e notificacoes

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
- novas notificacoes:
  - gravacao proxima
  - etapa atrasada
  - entrega pendente
  - aprovacao pendente

Criterio de aceite:

- o sino de notificacoes reflete eventos de filmmaker

### Dependencias

- `EPIC-04`
- `EPIC-05`

---

## EPIC-07 Onboarding e configuracoes do workspace

### Objetivo

Permitir escolher e alterar o perfil do workspace de maneira segura.

### Tarefas

#### `TASK-07.01` Adicionar escolha de modo na criacao de workspace

Arquivos alvo:

- `src/pages/Configuracoes.tsx`
- `src/context/AppContext.tsx`
- `src/data/`

Entregas:

- criacao de workspace com seletor de perfil
- valor padrao `social_media` para preservar o comportamento atual

Criterio de aceite:

- novos workspaces saem configurados com o modo certo

#### `TASK-07.02` Adicionar secao `Modo do workspace`

Arquivos alvo:

- `src/pages/Configuracoes.tsx`

Entregas:

- visualizar modo atual
- editar modo
- mostrar modulos habilitados
- pedir confirmacao para mudanca de perfil

Criterio de aceite:

- troca de modo nao apaga dados
- troca de modo atualiza navegacao e dashboard

#### `TASK-07.03` Customizacao de modulos

Arquivos alvo:

- `src/pages/Configuracoes.tsx`
- `src/utils/`

Entregas:

- habilitar/desabilitar modulos visiveis
- travar desativacoes invalidas quando houver dependencia forte

Criterio de aceite:

- configuracoes do workspace controlam a experiencia sem corromper dados

### Dependencias

- `EPIC-01`
- `EPIC-02`

---

## EPIC-08 Testes, rollout e endurecimento

### Objetivo

Garantir que a expansao nao cause regressao no produto atual.

### Tarefas

#### `TASK-08.01` Cobertura unitaria

Arquivos alvo:

- `src/domain/*.test.ts`
- `src/data/*.test.ts`
- `src/utils/*.test.ts`

Cobertura minima:

- resolucao de modo do workspace
- feature flags de navegacao
- validacoes de projeto
- serializacao dos novos settings
- notificacoes por modo

#### `TASK-08.02` Cobertura E2E social media

Arquivos alvo:

- `e2e/`

Entregas:

- garantir que o fluxo atual segue funcional em `social_media`

Fluxos minimos:

- abrir dashboard
- navegar em clientes, campanhas, conteudos
- criar ou editar item basico

#### `TASK-08.03` Cobertura E2E filmmaker

Arquivos alvo:

- `e2e/`

Entregas:

- criar workspace filmmaker
- abrir `Projetos`
- criar projeto
- mover etapa de producao
- verificar calendario ou notificacao basica

#### `TASK-08.04` Rollout gradual

Entregas:

- liberar primeiro apenas o modo `social_media` com a nova arquitetura
- liberar `filmmaker` atras de configuracao ou workspace novo
- monitorar erros e regressao antes de abrir para todos

### Dependencias

- todos os epicos anteriores

---

## Sequenciamento recomendado

## Fase A - Fundacao

- `EPIC-01`
- `EPIC-02`
- `EPIC-07` parcial

Meta:

- sistema entende `workspaceMode`
- navegacao e configuracao reagem a isso

## Fase B - Dominio filmmaker

- `EPIC-04`

Meta:

- banco e repositorios suportam `Project`

## Fase C - UI filmmaker minima

- `EPIC-05`
- `EPIC-06` parcial

Meta:

- filmmaker ja consegue usar o sistema

## Fase D - Endurecimento

- `EPIC-03`
- `EPIC-06` restante
- `EPIC-08`

Meta:

- experiencia refinada, com testes e observabilidade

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

## Novos arquivos provaveis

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

## Criterios de pronto para o primeiro release filmmaker

- workspace pode ser criado como `filmmaker`
- header mostra navegacao correta
- `Projetos` funciona com CRUD basico
- `Producao` funciona com etapas e status
- calendario mostra eventos relevantes de filmmaker
- tarefas e arquivos podem ser ligados a projetos
- notificacoes basicas do fluxo filmmaker aparecem
- o fluxo atual de social media continua funcionando
- build, lint, unitarios e E2E principais passam

---

## Riscos de implementacao

### Risco 1

Generalizar cedo demais o dominio e travar a entrega.

Mitigacao:

- manter `Campaign` intacto no primeiro ciclo
- introduzir `Project` como dominio paralelo

### Risco 2

Espalhar condicionais de `workspaceMode` em varias telas.

Mitigacao:

- centralizar em helpers e configs

### Risco 3

Quebrar o fluxo atual de social media durante a expansao.

Mitigacao:

- manter `social_media` como padrao
- cobrir regressao com E2E

### Risco 4

Criar uma UX confusa no modo hybrid.

Mitigacao:

- adiar o hybrid completo ate o filmmaker estar estabilizado

---

## Recomendacao operacional

Se a equipe for pequena, a melhor divisao pratica e:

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

## Proximo documento recomendado

Depois deste backlog, o proximo artefato util e uma especificacao tecnica com:

- schema exato das novas tabelas
- tipos TypeScript finais
- fluxos de tela
- migracoes SQL
- contratos do repositorio

Esse deve ser o documento que guia a implementacao de codigo.
