import React, { useEffect, useMemo, useState } from 'react';
import { Campaign, Client, Content, ContentFormValues, User } from '../../types';
import { CHANNEL_LABELS, CONTENT_TYPE_LABELS, PRIORITY_LABELS, cn } from '../../utils/format';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';
import { DatePicker } from './DatePicker';

type ContentFormProps = {
  initialValues?: Content;
  presetValues?: Partial<ContentFormValues>;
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

function buildInitialValues(
  clients: Client[],
  users: User[],
  initialValues?: Content,
  presetValues?: Partial<ContentFormValues>,
): ContentFormValues {
  if (initialValues) {
    return initialValues;
  }

  return {
    ...getDefaultValues(clients, users),
    ...presetValues,
    campaignId: presetValues?.campaignId || undefined,
    publishDate: presetValues?.publishDate || undefined,
    assigneeId: presetValues?.assigneeId || undefined,
    referenceLinks: presetValues?.referenceLinks ?? [],
  };
}

function getInitialAdvancedOpen(values?: Partial<ContentFormValues>) {
  return Boolean(
    values?.publishDate ||
      values?.caption?.trim() ||
      values?.notes?.trim() ||
      values?.referenceLinks?.length ||
      (values?.status && values.status !== 'planned'),
  );
}

const priorityOptions: Array<{
  value: ContentFormValues['priority'];
  label: string;
  description: string;
  activeClassName: string;
  inactiveClassName: string;
}> = [
  {
    value: 'low',
    label: PRIORITY_LABELS.low,
    description: 'Pode entrar na fila sem pressionar a operacao.',
    activeClassName: 'border-emerald-500 bg-emerald-500 text-white shadow-[0_12px_28px_rgba(16,185,129,0.24)]',
    inactiveClassName: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100',
  },
  {
    value: 'medium',
    label: PRIORITY_LABELS.medium,
    description: 'Prioridade padrao para manter o ritmo editorial.',
    activeClassName: 'border-amber-400 bg-amber-400 text-[#4a3200] shadow-[0_12px_28px_rgba(245,158,11,0.24)]',
    inactiveClassName: 'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-300 hover:bg-amber-100',
  },
  {
    value: 'high',
    label: PRIORITY_LABELS.high,
    description: 'Pede resposta rapida e entra na frente do backlog.',
    activeClassName: 'border-orange-500 bg-orange-500 text-white shadow-[0_12px_28px_rgba(249,115,22,0.24)]',
    inactiveClassName: 'border-orange-200 bg-orange-50 text-orange-800 hover:border-orange-300 hover:bg-orange-100',
  },
  {
    value: 'urgent',
    label: PRIORITY_LABELS.urgent,
    description: 'Entrega critica com risco imediato para prazo ou cliente.',
    activeClassName: 'border-rose-500 bg-rose-500 text-white shadow-[0_12px_28px_rgba(244,63,94,0.24)]',
    inactiveClassName: 'border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-300 hover:bg-rose-100',
  },
];

export function ContentForm({ initialValues, presetValues, users, clients, campaigns, onSubmit, onCancel }: ContentFormProps) {
  const [values, setValues] = useState<ContentFormValues>(() => buildInitialValues(clients, users, initialValues, presetValues));
  const [linksText, setLinksText] = useState((initialValues?.referenceLinks ?? []).join('\n'));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(getInitialAdvancedOpen(initialValues ?? presetValues));
  const presetKey = JSON.stringify(presetValues ?? {});

  useEffect(() => {
    const nextValues = buildInitialValues(clients, users, initialValues, presetValues);

    if (initialValues) {
      setValues(nextValues);
      setLinksText((nextValues.referenceLinks ?? []).join('\n'));
      setAdvancedOpen(getInitialAdvancedOpen(nextValues));
      return;
    }

    setValues(nextValues);
    setLinksText((nextValues.referenceLinks ?? []).join('\n'));
    setAdvancedOpen(getInitialAdvancedOpen(nextValues));
  }, [initialValues?.id, presetKey]);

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
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Abertura de Conteudo</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Preencha o essencial para o conteudo entrar na fila de producao.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="Titulo do Conteudo" required>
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
          <Field label="Responsavel pelo conteudo">
            <Select
              value={values.assigneeId ?? ''}
              onChange={(event) => setValues((current) => ({ ...current, assigneeId: event.target.value || undefined }))}
            >
              <option value="">Nao atribuido</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
          </Field>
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
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Especificacoes Essenciais</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Defina canal, prioridade e prazo principal do material.
          </p>
        </div>
        <div className="flex flex-col gap-6">
          <div className="rounded-[24px] border border-[var(--color-border-soft)] bg-[linear-gradient(180deg,rgba(248,249,251,0.96),rgba(255,255,255,1))] p-5 shadow-[0_18px_40px_rgba(33,33,33,0.06)]">
            <div className="border-b border-dashed border-[var(--color-border)] pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Prioridade operacional</p>
              <h4 className="mt-2 text-[16px] font-semibold text-[var(--color-ink)]">Escolha o nivel de resposta</h4>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Use a cor para sinalizar urgencia, ordem de producao e impacto no prazo.
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {priorityOptions.map((option) => {
                const isActive = option.value === values.priority;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setValues((current) => ({ ...current, priority: option.value }))}
                    aria-pressed={isActive}
                    className={cn(
                      'rounded-[18px] border px-4 py-4 text-left transition',
                      isActive ? option.activeClassName : option.inactiveClassName,
                    )}
                  >
                    <span className={cn('text-[10px] font-semibold uppercase tracking-[0.16em]', isActive ? 'text-current/80' : 'opacity-75')}>
                      Prioridade
                    </span>
                    <span className="mt-2 block text-sm font-semibold">{option.label}</span>
                    <span className={cn('mt-1 block text-xs leading-5', isActive ? 'text-current/85' : 'text-[var(--color-text-muted)]')}>
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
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
            <Field label="Tipo de conteudo" required>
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
            <Field label="Prazo final (Deadline)" required>
              <DatePicker
                value={values.deadline}
                onChange={(date) => setValues((current) => ({ ...current, deadline: date?.toISOString() || '' }))}
                enableTime
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="border-b border-dashed border-gray-200/70 pb-3">
          <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Briefing</h3>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Oriente redacao e design com o contexto minimo necessario.
          </p>
        </div>
        <Field label="Briefing / Direcionamento">
          <Textarea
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
            <h3 className="text-[16px] font-semibold text-[var(--color-ink)]">Avancado</h3>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Planejamento editorial, status manual e materiais de apoio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAdvancedOpen((current) => !current)}
            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-ink)] hover:bg-white/90"
          >
            {advancedOpen ? 'Ocultar avancado' : 'Mostrar avancado'}
          </button>
        </div>

        {advancedOpen ? (
          <div className="space-y-8 border-t border-dashed border-[var(--color-border)] pt-5">
            <div className="space-y-5">
              <div className="border-b border-dashed border-gray-200/70 pb-3">
                <h4 className="text-[15px] font-semibold text-[var(--color-ink)]">Planejamento Editorial</h4>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Use quando o conteudo ja tiver data de publicacao ou status definidos.
                </p>
              </div>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Data prevista de publicacao">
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
                    <option value="production">Producao</option>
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
                  Informacoes uteis que ajudam na execucao, mas nao precisam aparecer no preenchimento inicial.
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
                <Field label="Links de referencia (Inspiracoes)" hint="Insira um link por linha.">
                  <Textarea
                    value={linksText}
                    onChange={(event) => setLinksText(event.target.value)}
                    placeholder="https://pinterest.com/...&#10;https://instagram.com/..."
                    className="min-h-[100px]"
                  />
                </Field>
                <Field label="Observacoes extras (Uso interno)">
                  <Textarea
                    value={values.notes}
                    onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))}
                    placeholder="Lembretes, impulsionamento planejado, correcoes..."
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
        submitLabel={initialValues ? 'Salvar Conteudo' : 'Criar Conteudo'}
        cancelTestId="content-form-cancel"
        submitTestId="content-form-submit"
      />
    </form>
  );
}
