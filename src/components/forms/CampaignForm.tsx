import React, { useState } from 'react';
import { Campaign, CampaignFormValues, Client, User } from '../../types';
import { fromInputDateTimeValue, toInputDateTimeValue } from '../../utils/format';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

type CampaignFormProps = {
  initialValues?: Campaign;
  clients: Client[];
  users: User[];
  onSubmit: (values: CampaignFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(clients: Client[], users: User[]): CampaignFormValues {
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 2_592_000_000);
  return {
    name: '',
    clientId: clients[0]?.id ?? '',
    description: '',
    objective: '',
    startDate: now.toISOString(),
    endDate: nextMonth.toISOString(),
    status: 'planning',
    assigneeId: users[0]?.id,
    notes: '',
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function CampaignForm({ initialValues, clients, users, onSubmit, onCancel }: CampaignFormProps) {
  const [values, setValues] = useState<CampaignFormValues>(initialValues ?? getDefaultValues(clients, users));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await wait(220);
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nome da campanha">
          <Input required value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} />
        </Field>
        <Field label="Cliente">
          <Select value={values.clientId} onChange={(event) => setValues((current) => ({ ...current, clientId: event.target.value }))}>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Periodo inicial">
          <Input
            type="datetime-local"
            value={toInputDateTimeValue(values.startDate)}
            onChange={(event) => setValues((current) => ({ ...current, startDate: fromInputDateTimeValue(event.target.value) }))}
          />
        </Field>
        <Field label="Periodo final">
          <Input
            type="datetime-local"
            value={toInputDateTimeValue(values.endDate)}
            onChange={(event) => setValues((current) => ({ ...current, endDate: fromInputDateTimeValue(event.target.value) }))}
          />
        </Field>
        <Field label="Status">
          <Select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as CampaignFormValues['status'] }))}>
            <option value="planning">Planejamento</option>
            <option value="active">Ativa</option>
            <option value="paused">Pausada</option>
            <option value="completed">Concluida</option>
            <option value="archived">Arquivada</option>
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
      </div>
      <Field label="Descricao">
        <Textarea value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} />
      </Field>
      <Field label="Objetivo">
        <Textarea value={values.objective} onChange={(event) => setValues((current) => ({ ...current, objective: event.target.value }))} />
      </Field>
      <Field label="Observacoes">
        <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} />
      </Field>

      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar campanha' : 'Criar campanha'} />
    </form>
  );
}
