import React, { useMemo, useState } from 'react';
import { Campaign, Client, Content, ContentFormValues, User } from '../../types';
import {
  CHANNEL_LABELS,
  CONTENT_TYPE_LABELS,
  fromInputDateTimeValue,
  PRIORITY_LABELS,
  toInputDateTimeValue,
} from '../../utils/format';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

type ContentFormProps = {
  initialValues?: Content;
  users: User[];
  clients: Client[];
  campaigns: Campaign[];
  onSubmit: (values: ContentFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(clients: Client[], users: User[]): ContentFormValues {
  const now = new Date();
  const nextDay = new Date(now.getTime() + 86_400_000);
  return {
    title: '',
    clientId: clients[0]?.id ?? '',
    campaignId: undefined,
    type: 'post',
    channel: 'instagram',
    format: '',
    briefing: '',
    caption: '',
    deadline: nextDay.toISOString(),
    publishDate: nextDay.toISOString(),
    assigneeId: users[0]?.id,
    priority: 'medium',
    status: 'planned',
    notes: '',
    referenceLinks: [],
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ContentForm({ initialValues, users, clients, campaigns, onSubmit, onCancel }: ContentFormProps) {
  const [values, setValues] = useState<ContentFormValues>(initialValues ?? getDefaultValues(clients, users));
  const [linksText, setLinksText] = useState((initialValues?.referenceLinks ?? []).join('\n'));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableCampaigns = useMemo(
    () => campaigns.filter((campaign) => campaign.clientId === values.clientId && campaign.status !== 'archived'),
    [campaigns, values.clientId],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await wait(220);
      await onSubmit({
        ...values,
        campaignId: values.campaignId || undefined,
        assigneeId: values.assigneeId || undefined,
        referenceLinks: linksText.split('\n').map((link) => link.trim()).filter(Boolean),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Field label="Título">
          <Input required value={values.title} onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))} />
        </Field>
        <Field label="Cliente">
          <Select
            required
            value={values.clientId}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                clientId: event.target.value,
                campaignId: undefined,
              }))
            }
          >
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Campanha vinculada">
          <Select value={values.campaignId ?? ''} onChange={(event) => setValues((current) => ({ ...current, campaignId: event.target.value || undefined }))}>
            <option value="">Sem campanha</option>
            {availableCampaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo de conteúdo">
          <Select value={values.type} onChange={(event) => setValues((current) => ({ ...current, type: event.target.value as ContentFormValues['type'] }))}>
            {Object.entries(CONTENT_TYPE_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Canal">
          <Select value={values.channel} onChange={(event) => setValues((current) => ({ ...current, channel: event.target.value as ContentFormValues['channel'] }))}>
            {Object.entries(CHANNEL_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Formato">
          <Input value={values.format} onChange={(event) => setValues((current) => ({ ...current, format: event.target.value }))} />
        </Field>
        <Field label="Prazo">
          <Input
            type="datetime-local"
            required
            value={toInputDateTimeValue(values.deadline)}
            onChange={(event) => setValues((current) => ({ ...current, deadline: fromInputDateTimeValue(event.target.value) }))}
          />
        </Field>
        <Field label="Data prevista de publicação">
          <Input
            type="datetime-local"
            value={toInputDateTimeValue(values.publishDate)}
            onChange={(event) =>
              setValues((current) => ({ ...current, publishDate: event.target.value ? fromInputDateTimeValue(event.target.value) : '' }))
            }
          />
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
        <Field label="Prioridade">
          <Select value={values.priority} onChange={(event) => setValues((current) => ({ ...current, priority: event.target.value as ContentFormValues['priority'] }))}>
            {Object.entries(PRIORITY_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as ContentFormValues['status'] }))}>
            <option value="idea">Ideia</option>
            <option value="planned">Planejado</option>
            <option value="production">Produção</option>
            <option value="ready">Pronto</option>
            <option value="published">Publicado</option>
            <option value="late">Atrasado</option>
            <option value="archived">Arquivado</option>
          </Select>
        </Field>
      </div>

      <Field label="Briefing">
        <Textarea required value={values.briefing} onChange={(event) => setValues((current) => ({ ...current, briefing: event.target.value }))} />
      </Field>
      <Field label="Legenda ou descrição">
        <Textarea value={values.caption} onChange={(event) => setValues((current) => ({ ...current, caption: event.target.value }))} />
      </Field>
      <Field label="Observações">
        <Textarea value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} />
      </Field>
      <Field label="Links de referência" hint="Um link por linha.">
        <Textarea value={linksText} onChange={(event) => setLinksText(event.target.value)} />
      </Field>

      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar conteúdo' : 'Criar conteúdo'} />
    </form>
  );
}
