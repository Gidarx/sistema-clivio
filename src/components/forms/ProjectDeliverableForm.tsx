import React, { useState } from 'react';
import { Project, ProjectDeliverable, ProjectDeliverableFormValues } from '../../types';
import { DatePicker } from './DatePicker';
import { Field, Input, Select, SubmitBar } from './FormPrimitives';

type ProjectDeliverableFormProps = {
  initialValues?: ProjectDeliverable;
  projects: Project[];
  defaultProjectId?: string;
  onSubmit: (values: ProjectDeliverableFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(projects: Project[], defaultProjectId?: string): ProjectDeliverableFormValues {
  const now = new Date();
  const inSevenDays = new Date(now.getTime() + 604_800_000);

  return {
    projectId: defaultProjectId ?? projects[0]?.id ?? '',
    name: '',
    format: 'master_cut',
    version: 1,
    status: 'pending',
    deliveryDate: inSevenDays.toISOString(),
    approvedAt: undefined,
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ProjectDeliverableForm({
  initialValues,
  projects,
  defaultProjectId,
  onSubmit,
  onCancel,
}: ProjectDeliverableFormProps) {
  const [values, setValues] = useState<ProjectDeliverableFormValues>(
    initialValues ?? getDefaultValues(projects, defaultProjectId),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await wait(180);
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Projeto" required>
          <Select
            value={values.projectId}
            onChange={(event) => setValues((current) => ({ ...current, projectId: event.target.value }))}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={'Nome do entreg\u00e1vel'} required>
          <Input
            required
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
            placeholder="Ex.: Master final, teaser vertical, pacote de thumbs"
          />
        </Field>
        <Field label="Formato" required>
          <Input
            required
            value={values.format}
            onChange={(event) => setValues((current) => ({ ...current, format: event.target.value }))}
            placeholder="Ex.: 4K ProRes, H264 vertical, pacote JPG"
          />
        </Field>
        <Field label={'Vers\u00e3o'} required>
          <Input
            required
            min={1}
            type="number"
            value={values.version}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                version: Number(event.target.value || 1),
              }))
            }
          />
        </Field>
        <Field label="Status">
          <Select
            value={values.status}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                status: event.target.value as ProjectDeliverableFormValues['status'],
              }))
            }
          >
            <option value="pending">Pendente</option>
            <option value="in_review">{'Em revis\u00e3o'}</option>
            <option value="approved">Aprovado</option>
            <option value="delivered">Entregue</option>
            <option value="rejected">Rejeitado</option>
          </Select>
        </Field>
        <Field label="Entrega">
          <DatePicker
            value={values.deliveryDate}
            onChange={(date) =>
              setValues((current) => ({
                ...current,
                deliveryDate: date?.toISOString() || undefined,
              }))
            }
            enableTime
          />
        </Field>
        <Field label={'Aprova\u00e7\u00e3o'}>
          <DatePicker
            value={values.approvedAt}
            onChange={(date) =>
              setValues((current) => ({
                ...current,
                approvedAt: date?.toISOString() || undefined,
              }))
            }
            enableTime
          />
        </Field>
      </div>

      <SubmitBar
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={initialValues ? 'Salvar entreg\u00e1vel' : 'Criar entreg\u00e1vel'}
      />
    </form>
  );
}
