import React, { useState } from 'react';
import { Client, Project, ProjectFormValues, User } from '../../types';
import { DatePicker } from './DatePicker';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

type ProjectFormProps = {
  initialValues?: Project;
  clients: Client[];
  users: User[];
  onSubmit: (values: ProjectFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(clients: Client[], users: User[]): ProjectFormValues {
  const now = new Date();
  const inTwoWeeks = new Date(now.getTime() + 1_209_600_000);

  return {
    name: '',
    clientId: clients[0]?.id ?? '',
    type: 'brand_film',
    description: '',
    objective: '',
    status: 'planning',
    startDate: now.toISOString(),
    endDate: '',
    deliveryDate: inTwoWeeks.toISOString(),
    assigneeId: users[0]?.id,
    notes: '',
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ProjectForm({ initialValues, clients, users, onSubmit, onCancel }: ProjectFormProps) {
  const [values, setValues] = useState<ProjectFormValues>(initialValues ?? getDefaultValues(clients, users));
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
        <Field label="Nome do projeto" required>
          <Input required value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} />
        </Field>
        <Field label="Cliente" required>
          <Select value={values.clientId} onChange={(event) => setValues((current) => ({ ...current, clientId: event.target.value }))}>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo de projeto" required>
          <Input required value={values.type} onChange={(event) => setValues((current) => ({ ...current, type: event.target.value }))} placeholder="Ex.: brand_film, campanha, cobertura" />
        </Field>
        <Field label="Responsável">
          <Select value={values.assigneeId ?? ''} onChange={(event) => setValues((current) => ({ ...current, assigneeId: event.target.value || undefined }))}>
            <option value="">Sem responsável</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Início" required>
          <DatePicker
            value={values.startDate}
            onChange={(date) => setValues((current) => ({ ...current, startDate: date?.toISOString() || '' }))}
            enableTime
          />
        </Field>
        <Field label="Status">
          <Select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as ProjectFormValues['status'] }))}>
            <option value="planning">Planejamento</option>
            <option value="pre_production">Pré-produção</option>
            <option value="production">Produção</option>
            <option value="post_production">Pós-produção</option>
            <option value="delivered">Entregue</option>
            <option value="archived">Arquivado</option>
          </Select>
        </Field>
        <Field label="Fim">
          <DatePicker
            value={values.endDate}
            onChange={(date) => setValues((current) => ({ ...current, endDate: date?.toISOString() || undefined }))}
            enableTime
          />
        </Field>
        <Field label="Entrega">
          <DatePicker
            value={values.deliveryDate}
            onChange={(date) => setValues((current) => ({ ...current, deliveryDate: date?.toISOString() || undefined }))}
            enableTime
          />
        </Field>
      </div>

      <Field label="Descrição">
        <Textarea value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} />
      </Field>

      <Field label="Objetivo">
        <Textarea value={values.objective} onChange={(event) => setValues((current) => ({ ...current, objective: event.target.value }))} />
      </Field>

      <Field label="Observações">
        <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} />
      </Field>

      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar projeto' : 'Criar projeto'} />
    </form>
  );
}
