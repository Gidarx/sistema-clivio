import React, { useState } from 'react';
import { Client, ClientFormValues, User } from '../../types';
import { fromInputDateTimeValue, toInputDateTimeValue } from '../../utils/format';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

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
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nome da marca">
          <Input required value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} />
        </Field>
        <Field label="Logo ou avatar URL">
          <Input value={values.avatarUrl ?? ''} onChange={(event) => setValues((current) => ({ ...current, avatarUrl: event.target.value }))} />
        </Field>
        <Field label="Nicho">
          <Input required value={values.niche} onChange={(event) => setValues((current) => ({ ...current, niche: event.target.value }))} />
        </Field>
        <Field label="Plano contratado">
          <Input required value={values.plan} onChange={(event) => setValues((current) => ({ ...current, plan: event.target.value }))} />
        </Field>
        <Field label="Status do cliente">
          <Select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as ClientFormValues['status'] }))}>
            <option value="active">Ativo</option>
            <option value="onboarding">Onboarding</option>
            <option value="paused">Pausado</option>
            <option value="archived">Arquivado</option>
          </Select>
        </Field>
        <Field label="Responsavel interno">
          <Select value={values.ownerId ?? ''} onChange={(event) => setValues((current) => ({ ...current, ownerId: event.target.value || undefined }))}>
            <option value="">Sem responsavel</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Contato principal">
          <Input required value={values.primaryContact} onChange={(event) => setValues((current) => ({ ...current, primaryContact: event.target.value }))} />
        </Field>
        <Field label="Telefone">
          <Input value={values.phone} onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value }))} />
        </Field>
        <Field label="Email">
          <Input type="email" value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} />
        </Field>
        <Field label="Conteudos do mes">
          <Input
            type="number"
            min={0}
            value={values.monthlyContentQuota}
            onChange={(event) =>
              setValues((current) => ({ ...current, monthlyContentQuota: Number(event.target.value) || 0 }))
            }
          />
        </Field>
        <Field label="Data de entrada">
          <Input
            type="datetime-local"
            value={toInputDateTimeValue(values.startDate)}
            onChange={(event) => setValues((current) => ({ ...current, startDate: fromInputDateTimeValue(event.target.value) }))}
          />
        </Field>
        <Field label="Proxima entrega">
          <Input
            type="datetime-local"
            value={toInputDateTimeValue(values.nextDelivery)}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                nextDelivery: event.target.value ? fromInputDateTimeValue(event.target.value) : '',
              }))
            }
          />
        </Field>
      </div>

      <Field label="Descricao">
        <Textarea value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} />
      </Field>

      <div className="grid gap-5 md:grid-cols-3">
        <Field label="Instagram">
          <Input
            value={values.socials.instagram ?? ''}
            onChange={(event) =>
              setValues((current) => ({ ...current, socials: { ...current.socials, instagram: event.target.value } }))
            }
          />
        </Field>
        <Field label="LinkedIn">
          <Input
            value={values.socials.linkedin ?? ''}
            onChange={(event) =>
              setValues((current) => ({ ...current, socials: { ...current.socials, linkedin: event.target.value } }))
            }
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

      <Field label="Observacoes internas">
        <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} />
      </Field>

      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar cliente' : 'Criar cliente'} />
    </form>
  );
}
