import React, { useMemo, useState } from 'react';
import {
  Campaign,
  Client,
  Content,
  Project,
  ProjectDeliverable,
  ProjectStage,
  Task,
  TaskFormValues,
  User,
} from '../../types';
import { PRIORITY_LABELS } from '../../utils/format';
import { DatePicker } from './DatePicker';
import { Field, Input, Select, SegmentedControl, SubmitBar, Textarea } from './FormPrimitives';

type TaskFormProps = {
  initialValues?: Task;
  users: User[];
  clients: Client[];
  campaigns: Campaign[];
  contents: Content[];
  projects: Project[];
  projectStages: ProjectStage[];
  projectDeliverables: ProjectDeliverable[];
  onSubmit: (values: TaskFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(users: User[]): TaskFormValues {
  const due = new Date(Date.now() + 86_400_000);
  return {
    title: '',
    clientId: undefined,
    contentId: undefined,
    campaignId: undefined,
    projectId: undefined,
    projectStageId: undefined,
    projectDeliverableId: undefined,
    description: '',
    assigneeId: users[0]?.id,
    priority: 'medium',
    deadline: due.toISOString(),
    status: 'pending',
    notes: '',
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function TaskForm({
  initialValues,
  users,
  clients,
  campaigns,
  contents,
  projects,
  projectStages,
  projectDeliverables,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const shouldStartWithAdvancedOpen = Boolean(
    initialValues?.clientId ||
      initialValues?.campaignId ||
      initialValues?.contentId ||
      initialValues?.projectId ||
      initialValues?.projectStageId ||
      initialValues?.projectDeliverableId ||
      initialValues?.notes.trim() ||
      (initialValues?.status && initialValues.status !== 'pending'),
  );

  const [values, setValues] = useState<TaskFormValues>(initialValues ?? getDefaultValues(users));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(shouldStartWithAdvancedOpen);

  const priorityOptions = [
    { label: PRIORITY_LABELS.low, value: 'low' },
    { label: PRIORITY_LABELS.medium, value: 'medium' },
    { label: PRIORITY_LABELS.high, value: 'high' },
    { label: PRIORITY_LABELS.urgent, value: 'urgent' },
  ];
  const statusOptions = [
    { label: 'Pendente', value: 'pending' },
    { label: 'Em andamento', value: 'in_progress' },
    { label: 'Concluída', value: 'completed' },
    ...(values.status === 'late' ? [{ label: 'Atrasada', value: 'late' }] : []),
    ...(values.status === 'canceled' ? [{ label: 'Cancelada', value: 'canceled' }] : []),
  ];

  const projectRecord = useMemo(
    () => Object.fromEntries(projects.map((project) => [project.id, project])),
    [projects],
  );
  const stageRecord = useMemo(
    () => Object.fromEntries(projectStages.map((stage) => [stage.id, stage])),
    [projectStages],
  );
  const deliverableRecord = useMemo(
    () => Object.fromEntries(projectDeliverables.map((deliverable) => [deliverable.id, deliverable])),
    [projectDeliverables],
  );

  const relatedCampaigns = useMemo(
    () => campaigns.filter((campaign) => !values.clientId || campaign.clientId === values.clientId),
    [campaigns, values.clientId],
  );
  const relatedContents = useMemo(
    () => contents.filter((content) => !values.clientId || content.clientId === values.clientId),
    [contents, values.clientId],
  );
  const relatedProjects = useMemo(
    () =>
      projects.filter(
        (project) => project.status !== 'archived' && (!values.clientId || project.clientId === values.clientId),
      ),
    [projects, values.clientId],
  );
  const relatedStages = useMemo(
    () =>
      projectStages.filter(
        (stage) => !stage.archivedAt && (!values.projectId || stage.projectId === values.projectId),
      ),
    [projectStages, values.projectId],
  );
  const relatedDeliverables = useMemo(
    () =>
      projectDeliverables.filter(
        (deliverable) =>
          !deliverable.archivedAt && (!values.projectId || deliverable.projectId === values.projectId),
      ),
    [projectDeliverables, values.projectId],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await wait(220);
      await onSubmit({
        ...values,
        clientId: values.clientId || undefined,
        campaignId: values.campaignId || undefined,
        contentId: values.contentId || undefined,
        projectId: values.projectId || undefined,
        projectStageId: values.projectStageId || undefined,
        projectDeliverableId: values.projectDeliverableId || undefined,
        assigneeId: values.assigneeId || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-10" onSubmit={handleSubmit}>
      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Abertura de Tarefa</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Defina o essencial para a tarefa entrar em execução.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="O que deve ser feito? (Título)" required>
              <Input
                required
                value={values.title}
                onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
                placeholder="Ex: Atualizar banco de dados..."
              />
            </Field>
          </div>
          <Field label="Responsável">
            <Select
              value={values.assigneeId ?? ''}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  assigneeId: event.target.value || undefined,
                }))
              }
            >
              <option value="">Nenhum responsável</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Prazo (Deadline)" required>
            <DatePicker
              value={values.deadline}
              onChange={(date) =>
                setValues((current) => ({
                  ...current,
                  deadline: date?.toISOString() || '',
                }))
              }
              enableTime
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Prioridade">
              <SegmentedControl
                value={values.priority}
                onChange={(val) =>
                  setValues((current) => ({
                    ...current,
                    priority: val as TaskFormValues['priority'],
                  }))
                }
                options={priorityOptions}
              />
            </Field>
          </div>
        </div>
        <Field label="Descrição detalhada">
          <Textarea
            value={values.description}
            onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
            placeholder="Forneça instruções exatas do que deve ser resolvido..."
            className="min-h-[160px]"
          />
        </Field>
      </section>

      <section className="space-y-4 rounded-[24px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)]/55 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Avançado</h3>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Vínculos, status manual e notas internas.</p>
          </div>
          <button
            type="button"
            onClick={() => setAdvancedOpen((current) => !current)}
            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-ink)] hover:bg-white/90"
          >
            {advancedOpen ? 'Ocultar avançado' : 'Mostrar avançado'}
          </button>
        </div>

        {advancedOpen ? (
          <div className="space-y-8 border-t border-dashed border-[var(--color-border)] pt-5">
            <div className="space-y-5">
              <div className="border-b border-dashed border-gray-200/70 pb-3">
                <h4 className="text-[15px] font-semibold text-[var(--color-ink)]">Relacionamentos</h4>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Use apenas quando a tarefa precisar ficar vinculada a outro item do sistema.
                </p>
              </div>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Cliente associado">
                  <Select
                    value={values.clientId ?? ''}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        clientId: event.target.value || undefined,
                        campaignId: undefined,
                        contentId: undefined,
                        projectId: undefined,
                        projectStageId: undefined,
                        projectDeliverableId: undefined,
                      }))
                    }
                  >
                    <option value="">Para a agência (Interno)</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Projeto vinculado">
                  <Select
                    value={values.projectId ?? ''}
                    onChange={(event) => {
                      const nextProjectId = event.target.value || undefined;
                      const nextProject = nextProjectId ? projectRecord[nextProjectId] : undefined;
                      setValues((current) => ({
                        ...current,
                        clientId: nextProject?.clientId ?? current.clientId,
                        campaignId: undefined,
                        contentId: undefined,
                        projectId: nextProjectId,
                        projectStageId: undefined,
                        projectDeliverableId: undefined,
                      }));
                    }}
                  >
                    <option value="">Nenhum / Não listado</option>
                    {relatedProjects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Campanha vinculada">
                  <Select
                    value={values.campaignId ?? ''}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        campaignId: event.target.value || undefined,
                      }))
                    }
                  >
                    <option value="">Nenhuma</option>
                    {relatedCampaigns.map((campaign) => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Atrelar a Etapa do Projeto">
                  <Select
                    value={values.projectStageId ?? ''}
                    onChange={(event) => {
                      const nextStageId = event.target.value || undefined;
                      const nextStage = nextStageId ? stageRecord[nextStageId] : undefined;
                      const nextProject = nextStage ? projectRecord[nextStage.projectId] : undefined;
                      setValues((current) => ({
                        ...current,
                        clientId: nextProject?.clientId ?? current.clientId,
                        campaignId: undefined,
                        contentId: undefined,
                        projectId: nextProject?.id ?? current.projectId,
                        projectStageId: nextStageId,
                        projectDeliverableId: undefined,
                      }));
                    }}
                  >
                    <option value="">Nenhuma / Solta</option>
                    {relatedStages.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Atrelar a um Entregável">
                  <Select
                    value={values.projectDeliverableId ?? ''}
                    onChange={(event) => {
                      const nextDeliverableId = event.target.value || undefined;
                      const nextDeliverable = nextDeliverableId ? deliverableRecord[nextDeliverableId] : undefined;
                      const nextProject = nextDeliverable ? projectRecord[nextDeliverable.projectId] : undefined;
                      setValues((current) => ({
                        ...current,
                        clientId: nextProject?.clientId ?? current.clientId,
                        campaignId: undefined,
                        contentId: undefined,
                        projectId: nextProject?.id ?? current.projectId,
                        projectStageId: undefined,
                        projectDeliverableId: nextDeliverableId,
                      }));
                    }}
                  >
                    <option value="">Nenhum</option>
                    {relatedDeliverables.map((deliverable) => (
                      <option key={deliverable.id} value={deliverable.id}>
                        {deliverable.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Atrelar a Conteúdo/Post">
                  <Select
                    value={values.contentId ?? ''}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        contentId: event.target.value || undefined,
                      }))
                    }
                  >
                    <option value="">Nenhum</option>
                    {relatedContents.map((content) => (
                      <option key={content.id} value={content.id}>
                        {content.title}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </div>

            <div className="space-y-5">
              <div className="border-b border-dashed border-gray-200/70 pb-3">
                <h4 className="text-[15px] font-semibold text-[var(--color-ink)]">Controle Manual</h4>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Use em edições especiais, quando precisar ajustar o estado ou guardar contexto interno.
                </p>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <Field label="Status">
                  <SegmentedControl
                    value={values.status}
                    onChange={(val) =>
                      setValues((current) => ({
                        ...current,
                        status: val as TaskFormValues['status'],
                      }))
                    }
                    options={statusOptions}
                  />
                </Field>
                <Field label="Anotações / Notas / Refs">
                  <Textarea
                    value={values.notes}
                    onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))}
                    placeholder="..."
                  />
                </Field>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <SubmitBar
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={initialValues ? 'Salvar Tarefa' : 'Criar Tarefa'}
      />
    </form>
  );
}
