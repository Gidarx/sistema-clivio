import React, { useState } from 'react';
import { Campaign, CampaignFormValues, Client, User } from '../../types';
import { Field, Input, Select, SegmentedControl, SubmitBar, Textarea } from './FormPrimitives';
import { DatePicker } from './DatePicker';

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
  const statusOptions = [
    { label: 'Planejamento', value: 'planning' },
    { label: 'Ativa', value: 'active' },
    { label: 'Pausada', value: 'paused' },
    { label: 'Concluída', value: 'completed' },
    ...(values.status === 'archived' ? [{ label: 'Arquivada', value: 'archived' }] : []),
  ];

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
    <form className="space-y-10" onSubmit={handleSubmit}>
      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Planejamento Básico</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informações primárias da campanha.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="Nome da campanha" required>
              <Input required value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} placeholder="Ex: Black Friday 2026" />
            </Field>
          </div>
          <Field label="Cliente" required>
            <Select value={values.clientId} onChange={(event) => setValues((current) => ({ ...current, clientId: event.target.value }))}>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </Select>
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
          <Field label="Período inicial" required>
            <DatePicker
              value={values.startDate}
              onChange={(date) => setValues((current) => ({ ...current, startDate: date?.toISOString() || '' }))}
              enableTime
            />
          </Field>
          <Field label="Período final previsto" required>
            <DatePicker
              value={values.endDate}
              onChange={(date) => setValues((current) => ({ ...current, endDate: date?.toISOString() || '' }))}
              enableTime
            />
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Progresso</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Acompanhamento do estado atual da campanha.</p>
        </div>
        <Field label="Status">
          <SegmentedControl
            value={values.status}
            onChange={(val) => setValues((current) => ({ ...current, status: val as CampaignFormValues['status'] }))}
            options={statusOptions}
          />
        </Field>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Detalhes</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informações adicionais e metas.</p>
        </div>
        <Field label="Descrição da campanha">
          <Textarea value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} placeholder="Um resumo sobre do que se trata..." />
        </Field>
        <Field label="Objetivo / Metas">
          <Textarea value={values.objective} onChange={(event) => setValues((current) => ({ ...current, objective: event.target.value }))} placeholder="Ex: Alcançar 10k leads, 5% conversão..." />
        </Field>
        <Field label="Observações internas">
          <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} className="min-h-[100px]" />
        </Field>
      </section>

      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar Campanha' : 'Criar Campanha'} />
    </form>
  );
}
