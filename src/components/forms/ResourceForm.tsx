import React, { useMemo, useState } from 'react';
import {
  Campaign,
  Client,
  Content,
  Project,
  ProjectDeliverable,
  ProjectStage,
  Resource,
  ResourceFormValues,
} from '../../types';
import { Field, Input, Select, SubmitBar } from './FormPrimitives';

type ResourceFormProps = {
  initialValues?: Resource;
  clients: Client[];
  campaigns: Campaign[];
  contents: Content[];
  projects: Project[];
  projectStages: ProjectStage[];
  projectDeliverables: ProjectDeliverable[];
  onSubmit: (values: ResourceFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(clients: Client[], projects: Project[]): ResourceFormValues {
  return {
    name: '',
    url: '',
    kind: 'link',
    category: 'reference',
    entityType: projects.length ? 'project' : 'client',
    entityId: projects[0]?.id ?? clients[0]?.id ?? '',
    addedById: 'user-1',
    uploadFile: null,
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ResourceForm({
  initialValues,
  clients,
  campaigns,
  contents,
  projects,
  projectStages,
  projectDeliverables,
  onSubmit,
  onCancel,
}: ResourceFormProps) {
  const [values, setValues] = useState<ResourceFormValues>(
    initialValues
      ? { ...initialValues, uploadFile: null }
      : getDefaultValues(clients, projects.filter((project) => project.status !== 'archived')),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const entityOptions = useMemo(() => {
    if (values.entityType === 'client') {
      return clients.map((client) => ({ id: client.id, label: client.name }));
    }
    if (values.entityType === 'campaign') {
      return campaigns.map((campaign) => ({ id: campaign.id, label: campaign.name }));
    }
    if (values.entityType === 'content') {
      return contents.map((content) => ({ id: content.id, label: content.title }));
    }
    if (values.entityType === 'project') {
      return projects.map((project) => ({ id: project.id, label: project.name }));
    }
    if (values.entityType === 'project_stage') {
      return projectStages.map((stage) => ({ id: stage.id, label: stage.name }));
    }
    return projectDeliverables.map((deliverable) => ({ id: deliverable.id, label: deliverable.name }));
  }, [campaigns, clients, contents, projectDeliverables, projectStages, projects, values.entityType]);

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
        <Field label="Nome" required>
          <Input
            required
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
          />
        </Field>

        <Field label="Tipo">
          <Select
            value={values.kind}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                kind: event.target.value as ResourceFormValues['kind'],
                url: event.target.value === 'file' ? '' : current.url,
                uploadFile: event.target.value === 'link' ? null : current.uploadFile ?? null,
              }))
            }
          >
            <option value="link">Link</option>
            <option value="file">Arquivo</option>
          </Select>
        </Field>

        {values.kind === 'file' ? (
          <Field
            label="Arquivo"
            required
            hint={values.uploadFile ? values.uploadFile.name : 'Upload direto para o Supabase Storage'}
          >
            <input
              type="file"
              className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm text-[var(--color-ink)] outline-none transition file:mr-4 file:rounded-full file:border-0 file:bg-[var(--color-ink)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-black"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setValues((current) => ({
                  ...current,
                  uploadFile: file,
                  url: '',
                  name: current.name || file?.name || current.name,
                }));
              }}
            />
          </Field>
        ) : (
          <Field label="URL ou caminho" required>
            <Input
              required
              value={values.url}
              onChange={(event) => setValues((current) => ({ ...current, url: event.target.value }))}
            />
          </Field>
        )}

        <Field label="Categoria">
          <Select
            value={values.category}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                category: event.target.value as ResourceFormValues['category'],
              }))
            }
          >
            <option value="reference">{'Refer\u00eancia'}</option>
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
            <option value="content">{'Conte\u00fado'}</option>
            <option value="campaign">Campanha</option>
            <option value="project">Projeto</option>
            <option value="project_stage">Etapa</option>
            <option value="project_deliverable">{'Entreg\u00e1vel'}</option>
          </Select>
        </Field>

        <Field label="Item vinculado" required>
          <Select
            value={values.entityId}
            onChange={(event) => setValues((current) => ({ ...current, entityId: event.target.value }))}
          >
            <option value="">Selecione</option>
            {entityOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <SubmitBar
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={initialValues ? 'Salvar material' : 'Adicionar material'}
      />
    </form>
  );
}
