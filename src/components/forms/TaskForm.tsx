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
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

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

function getDefaultValues(clients: Client[], users: User[]): TaskFormValues {
  const due = new Date(Date.now() + 86_400_000);
  return {
    title: '',
    clientId: clients[0]?.id ?? '',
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
  const [values, setValues] = useState<TaskFormValues>(initialValues ?? getDefaultValues(clients, users));
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Field label={'T\u00edtulo'}>
          <Input
            required
            value={values.title}
            onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
          />
        </Field>

        <Field label="Cliente vinculado">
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
            <option value="">Sem cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={'Respons\u00e1vel'}>
          <Select
            value={values.assigneeId ?? ''}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                assigneeId: event.target.value || undefined,
              }))
            }
          >
            <option value="">{'Sem respons\u00e1vel'}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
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
            <option value="">Sem projeto</option>
            {relatedProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Etapa vinculada">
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
            <option value="">Sem etapa</option>
            {relatedStages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={'Entreg\u00e1vel vinculado'}>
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
            <option value="">{'Sem entreg\u00e1vel'}</option>
            {relatedDeliverables.map((deliverable) => (
              <option key={deliverable.id} value={deliverable.id}>
                {deliverable.name}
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
            <option value="">Sem campanha</option>
            {relatedCampaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={'Conte\u00fado vinculado'}>
          <Select
            value={values.contentId ?? ''}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                contentId: event.target.value || undefined,
              }))
            }
          >
            <option value="">{'Sem conte\u00fado'}</option>
            {relatedContents.map((content) => (
              <option key={content.id} value={content.id}>
                {content.title}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Prazo">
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

        <Field label="Prioridade">
          <Select
            value={values.priority}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                priority: event.target.value as TaskFormValues['priority'],
              }))
            }
          >
            {Object.entries(PRIORITY_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Status">
          <Select
            value={values.status}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                status: event.target.value as TaskFormValues['status'],
              }))
            }
          >
            <option value="pending">Pendente</option>
            <option value="in_progress">Em andamento</option>
            <option value="completed">{'Conclu\u00edda'}</option>
            <option value="late">Atrasada</option>
            <option value="canceled">Cancelada</option>
          </Select>
        </Field>
      </div>

      <Field label={'Descri\u00e7\u00e3o'}>
        <Textarea
          value={values.description}
          onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
        />
      </Field>

      <Field label={'Observa\u00e7\u00f5es'}>
        <Textarea
          value={values.notes}
          onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))}
        />
      </Field>

      <SubmitBar
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={initialValues ? 'Salvar tarefa' : 'Criar tarefa'}
      />
    </form>
  );
}
