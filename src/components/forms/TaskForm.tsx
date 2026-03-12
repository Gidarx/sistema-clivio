import React, { useMemo, useState } from 'react';
import { Campaign, Client, Content, Task, TaskFormValues, User } from '../../types';
import { fromInputDateTimeValue, PRIORITY_LABELS, toInputDateTimeValue } from '../../utils/format';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

type TaskFormProps = {
  initialValues?: Task;
  users: User[];
  clients: Client[];
  campaigns: Campaign[];
  contents: Content[];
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

export function TaskForm({ initialValues, users, clients, campaigns, contents, onSubmit, onCancel }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(initialValues ?? getDefaultValues(clients, users));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const relatedCampaigns = useMemo(
    () => campaigns.filter((campaign) => !values.clientId || campaign.clientId === values.clientId),
    [campaigns, values.clientId],
  );
  const relatedContents = useMemo(
    () => contents.filter((content) => !values.clientId || content.clientId === values.clientId),
    [contents, values.clientId],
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
        assigneeId: values.assigneeId || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Field label="Titulo">
          <Input required value={values.title} onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))} />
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
        <Field label="Responsavel">
          <Select value={values.assigneeId ?? ''} onChange={(event) => setValues((current) => ({ ...current, assigneeId: event.target.value || undefined }))}>
            <option value="">Sem responsavel</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Campanha vinculada">
          <Select value={values.campaignId ?? ''} onChange={(event) => setValues((current) => ({ ...current, campaignId: event.target.value || undefined }))}>
            <option value="">Sem campanha</option>
            {relatedCampaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Conteudo vinculado">
          <Select value={values.contentId ?? ''} onChange={(event) => setValues((current) => ({ ...current, contentId: event.target.value || undefined }))}>
            <option value="">Sem conteudo</option>
            {relatedContents.map((content) => (
              <option key={content.id} value={content.id}>
                {content.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Prazo">
          <Input
            type="datetime-local"
            value={toInputDateTimeValue(values.deadline)}
            onChange={(event) => setValues((current) => ({ ...current, deadline: fromInputDateTimeValue(event.target.value) }))}
          />
        </Field>
        <Field label="Prioridade">
          <Select value={values.priority} onChange={(event) => setValues((current) => ({ ...current, priority: event.target.value as TaskFormValues['priority'] }))}>
            {Object.entries(PRIORITY_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as TaskFormValues['status'] }))}>
            <option value="pending">Pendente</option>
            <option value="in_progress">Em andamento</option>
            <option value="completed">Concluida</option>
            <option value="late">Atrasada</option>
            <option value="canceled">Cancelada</option>
          </Select>
        </Field>
      </div>
      <Field label="Descricao">
        <Textarea value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} />
      </Field>
      <Field label="Observacoes">
        <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} />
      </Field>
      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar tarefa' : 'Criar tarefa'} />
    </form>
  );
}
