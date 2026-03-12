import React, { useMemo, useState } from 'react';
import { Campaign, Client, Content, Resource, ResourceFormValues } from '../../types';
import { Field, Input, Select, SubmitBar } from './FormPrimitives';

type ResourceFormProps = {
  initialValues?: Resource;
  clients: Client[];
  campaigns: Campaign[];
  contents: Content[];
  onSubmit: (values: ResourceFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(clients: Client[]): ResourceFormValues {
  return {
    name: '',
    url: '',
    kind: 'link',
    category: 'reference',
    entityType: 'client',
    entityId: clients[0]?.id ?? '',
    addedById: 'user-1',
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ResourceForm({ initialValues, clients, campaigns, contents, onSubmit, onCancel }: ResourceFormProps) {
  const [values, setValues] = useState<ResourceFormValues>(initialValues ?? getDefaultValues(clients));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const entityOptions = useMemo(() => {
    if (values.entityType === 'client') {
      return clients.map((client) => ({ id: client.id, label: client.name }));
    }
    if (values.entityType === 'campaign') {
      return campaigns.map((campaign) => ({ id: campaign.id, label: campaign.name }));
    }
    return contents.map((content) => ({ id: content.id, label: content.title }));
  }, [campaigns, clients, contents, values.entityType]);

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
        <Field label="Nome">
          <Input required value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} />
        </Field>
        <Field label="URL ou caminho">
          <Input required value={values.url} onChange={(event) => setValues((current) => ({ ...current, url: event.target.value }))} />
        </Field>
        <Field label="Tipo">
          <Select value={values.kind} onChange={(event) => setValues((current) => ({ ...current, kind: event.target.value as ResourceFormValues['kind'] }))}>
            <option value="link">Link</option>
            <option value="file">Arquivo</option>
          </Select>
        </Field>
        <Field label="Categoria">
          <Select value={values.category} onChange={(event) => setValues((current) => ({ ...current, category: event.target.value as ResourceFormValues['category'] }))}>
            <option value="reference">Referencia</option>
            <option value="asset">Asset</option>
            <option value="document">Documento</option>
            <option value="briefing">Briefing</option>
          </Select>
        </Field>
        <Field label="Contexto">
          <Select
            value={values.entityType}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                entityType: event.target.value as ResourceFormValues['entityType'],
                entityId: '',
              }))
            }
          >
            <option value="client">Cliente</option>
            <option value="content">Conteudo</option>
            <option value="campaign">Campanha</option>
          </Select>
        </Field>
        <Field label="Item vinculado">
          <Select value={values.entityId} onChange={(event) => setValues((current) => ({ ...current, entityId: event.target.value }))}>
            <option value="">Selecione</option>
            {entityOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <SubmitBar onCancel={onCancel} isSubmitting={isSubmitting} submitLabel={initialValues ? 'Salvar material' : 'Adicionar material'} />
    </form>
  );
}
