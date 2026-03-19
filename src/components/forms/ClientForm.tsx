import React, { useState } from 'react';
import { Client, ClientFormValues, User } from '../../types';
import { Field, Input, Select, SegmentedControl, SubmitBar, Textarea } from './FormPrimitives';
import { DatePicker } from './DatePicker';

type ClientFormProps = {
  initialValues?: Client;
  users: User[];
  onSubmit: (values: ClientFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(users: User[]): ClientFormValues {
  return {
    name: '',
    avatarUrl: '',
    niche: '',
    description: '',
    plan: 'Retainer',
    status: 'active',
    primaryContact: '',
    phone: '',
    email: '',
    socials: {},
    notes: '',
    startDate: new Date().toISOString(),
    nextDelivery: '',
    monthlyContentQuota: 8,
    ownerId: users[0]?.id,
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ClientForm({ initialValues, users, onSubmit, onCancel }: ClientFormProps) {
  const [values, setValues] = useState<ClientFormValues>(initialValues ?? getDefaultValues(users));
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
    <form className="space-y-10" onSubmit={handleSubmit}>
      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Identificação</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informações básicas da marca atendida.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Nome da marca" required>
            <Input required value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} placeholder="Ex: Acme Corp" />
          </Field>
          <Field label="Logo ou avatar URL">
            <Input value={values.avatarUrl ?? ''} onChange={(event) => setValues((current) => ({ ...current, avatarUrl: event.target.value }))} placeholder="https://..." />
          </Field>
          <Field label="Nicho" required>
            <Input required value={values.niche} onChange={(event) => setValues((current) => ({ ...current, niche: event.target.value }))} placeholder="Ex: Tecnologia, Estética..." />
          </Field>
          <Field label="Status do cliente">
            <SegmentedControl
              value={values.status}
              onChange={(val) => setValues((current) => ({ ...current, status: val as ClientFormValues['status'] }))}
              options={[
                { label: 'Ativo', value: 'active' },
                { label: 'Onboarding', value: 'onboarding' },
                { label: 'Pausado', value: 'paused' },
                { label: 'Arquivado', value: 'archived' },
              ]}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Descrição">
              <Textarea value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} placeholder="Descrição rápida do que a marca faz..." />
            </Field>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Contato & Operação</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Detalhes para contato direto e alocação interna.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Responsável interno">
            <Select value={values.ownerId ?? ''} onChange={(event) => setValues((current) => ({ ...current, ownerId: event.target.value || undefined }))}>
              <option value="">Sem responsável</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Contato principal" required>
            <Input required value={values.primaryContact} onChange={(event) => setValues((current) => ({ ...current, primaryContact: event.target.value }))} placeholder="Nome do cliente" />
          </Field>
          <Field label="Telefone">
            <Input value={values.phone} onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value }))} placeholder="(00) 00000-0000" />
          </Field>
          <Field label="Email">
            <Input type="email" value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} placeholder="contato@empresa.com" />
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Contrato & Escopo</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Escopo contratado e principais marcos operacionais.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Plano contratado" required>
            <Input required value={values.plan} onChange={(event) => setValues((current) => ({ ...current, plan: event.target.value }))} placeholder="Ex: Retainer, Projeto Avulso" />
          </Field>
          <Field label="Conteúdos do mês">
            <Input
              type="number"
              min={0}
              value={values.monthlyContentQuota}
              onChange={(event) =>
                setValues((current) => ({ ...current, monthlyContentQuota: Number(event.target.value) || 0 }))
              }
            />
          </Field>
          <Field label="Data de entrada" required>
            <DatePicker
              value={values.startDate}
              onChange={(date) => setValues((current) => ({ ...current, startDate: date?.toISOString() || '' }))}
            />
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Canais Sociais</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Para uso como referência nos conteúdos.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Field label="Instagram">
            <Input
              value={values.socials.instagram ?? ''}
              onChange={(event) =>
                setValues((current) => ({ ...current, socials: { ...current.socials, instagram: event.target.value } }))
              }
              placeholder="@marca"
            />
          </Field>
          <Field label="LinkedIn">
            <Input
              value={values.socials.linkedin ?? ''}
              onChange={(event) =>
                setValues((current) => ({ ...current, socials: { ...current.socials, linkedin: event.target.value } }))
              }
              placeholder="/company/marca"
            />
          </Field>
          <Field label="Outro canal">
            <Input
              value={values.socials.other ?? ''}
              onChange={(event) =>
                setValues((current) => ({ ...current, socials: { ...current.socials, other: event.target.value } }))
              }
            />
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Notas Internas</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informações operacionais que não precisam aparecer junto aos canais da marca.</p>
        </div>
        <Field label="Observações internas">
          <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} placeholder="Informações sensíveis, regras de linguagem, etc..." />
        </Field>
      </section>

      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar Cliente' : 'Criar Cliente'} />
    </form>
  );
}
