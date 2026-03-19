import React, { useMemo, useState } from 'react';
import { Campaign, Client, Content, ContentFormValues, User } from '../../types';
import { CHANNEL_LABELS, CONTENT_TYPE_LABELS, PRIORITY_LABELS } from '../../utils/format';
import { Field, Input, Select, SegmentedControl, SubmitBar, Textarea } from './FormPrimitives';
import { DatePicker } from './DatePicker';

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
    publishDate: undefined,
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
  const shouldStartWithAdvancedOpen = Boolean(
    initialValues?.campaignId ||
      initialValues?.publishDate ||
      initialValues?.caption.trim() ||
      initialValues?.notes.trim() ||
      initialValues?.referenceLinks.length ||
      (initialValues?.status && initialValues.status !== 'planned'),
  );

  const [values, setValues] = useState<ContentFormValues>(initialValues ?? getDefaultValues(clients, users));
  const [linksText, setLinksText] = useState((initialValues?.referenceLinks ?? []).join('\n'));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(shouldStartWithAdvancedOpen);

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
        publishDate: values.publishDate || undefined,
        assigneeId: values.assigneeId || undefined,
        referenceLinks: linksText
          .split('\n')
          .map((link) => link.trim())
          .filter(Boolean),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-10" onSubmit={handleSubmit}>
      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Abertura de Conteúdo</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Preencha o essencial para o conteúdo entrar na fila de produção.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="Título do Conteúdo" required>
              <Input
                required
                value={values.title}
                onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
                placeholder="Ex: Post Carrossel Dicas"
              />
            </Field>
          </div>
          <Field label="Cliente" required>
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
              <option value="" disabled>
                Selecione um cliente...
              </option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Responsável pelo conteúdo">
            <Select
              value={values.assigneeId ?? ''}
              onChange={(event) => setValues((current) => ({ ...current, assigneeId: event.target.value || undefined }))}
            >
              <option value="">Não atribuído</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Especificações Essenciais</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Defina formato, canal e prazo principal do material.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Canal" required>
            <Select
              value={values.channel}
              onChange={(event) => setValues((current) => ({ ...current, channel: event.target.value as ContentFormValues['channel'] }))}
            >
              {Object.entries(CHANNEL_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tipo de conteúdo" required>
            <Select
              value={values.type}
              onChange={(event) => setValues((current) => ({ ...current, type: event.target.value as ContentFormValues['type'] }))}
            >
              {Object.entries(CONTENT_TYPE_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="xl:col-span-2">
            <Field label="Formato (Ex: 1080x1080, PDF...)" required>
              <Input
                required
                value={values.format}
                onChange={(event) => setValues((current) => ({ ...current, format: event.target.value }))}
                placeholder="Ex: 1080x1350"
              />
            </Field>
          </div>
          <div className="xl:col-span-2">
            <Field label="Prazo final (Deadline)" required>
              <DatePicker
                value={values.deadline}
                onChange={(date) => setValues((current) => ({ ...current, deadline: date?.toISOString() || '' }))}
                enableTime
              />
            </Field>
          </div>
          <div className="xl:col-span-2">
            <Field label="Prioridade">
              <SegmentedControl
                value={values.priority}
                onChange={(val) => setValues((current) => ({ ...current, priority: val as ContentFormValues['priority'] }))}
                options={[
                  { label: PRIORITY_LABELS.low, value: 'low' },
                  { label: PRIORITY_LABELS.medium, value: 'medium' },
                  { label: PRIORITY_LABELS.high, value: 'high' },
                  { label: PRIORITY_LABELS.urgent, value: 'urgent' },
                ]}
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Briefing</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Oriente redação e design com o contexto mínimo necessário.
          </p>
        </div>
        <Field label="Briefing / Direcionamento" required>
          <Textarea
            required
            value={values.briefing}
            onChange={(event) => setValues((current) => ({ ...current, briefing: event.target.value }))}
            placeholder="Escreva o direcionamento completo para o redator/designer..."
            className="min-h-[160px]"
          />
        </Field>
      </section>

      <section className="space-y-4 rounded-[24px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)]/55 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Avançado</h3>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Planejamento editorial, status manual e materiais de apoio.
            </p>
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
                <h4 className="text-[15px] font-semibold text-[var(--color-ink)]">Planejamento Editorial</h4>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Use quando o conteúdo fizer parte de uma campanha ou já tiver data/status definidos.
                </p>
              </div>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Campanha vinculada">
                  <Select
                    value={values.campaignId ?? ''}
                    onChange={(event) => setValues((current) => ({ ...current, campaignId: event.target.value || undefined }))}
                  >
                    <option value="">Nenhuma / Avulso</option>
                    {availableCampaigns.map((campaign) => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Data prevista de publicação">
                  <DatePicker
                    value={values.publishDate}
                    onChange={(date) => setValues((current) => ({ ...current, publishDate: date?.toISOString() || undefined }))}
                    enableTime
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={values.status}
                    onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as ContentFormValues['status'] }))}
                  >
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
            </div>

            <div className="space-y-5">
              <div className="border-b border-dashed border-gray-200/70 pb-3">
                <h4 className="text-[15px] font-semibold text-[var(--color-ink)]">Complementos</h4>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Informações úteis que ajudam na execução, mas não precisam aparecer no preenchimento inicial.
                </p>
              </div>
              <Field label="Legenda / Texto do post (Opcional)">
                <Textarea
                  value={values.caption}
                  onChange={(event) => setValues((current) => ({ ...current, caption: event.target.value }))}
                  placeholder="Texto que vai junto com a imagem na rede social..."
                />
              </Field>
              <div className="grid gap-6 md:grid-cols-2">
                <Field label="Links de referência (Inspirações)" hint="Insira um link por linha.">
                  <Textarea
                    value={linksText}
                    onChange={(event) => setLinksText(event.target.value)}
                    placeholder="https://pinterest.com/...&#10;https://instagram.com/..."
                    className="min-h-[100px]"
                  />
                </Field>
                <Field label="Observações extras (Uso interno)">
                  <Textarea
                    value={values.notes}
                    onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))}
                    placeholder="Lembretes, impulsionamento planejado, correções..."
                    className="min-h-[100px]"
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
        submitLabel={initialValues ? 'Salvar Conteúdo' : 'Criar Conteúdo'}
      />
    </form>
  );
}
