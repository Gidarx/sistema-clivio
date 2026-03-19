import React, { useState } from 'react';
import { Project, ProjectStage, ProjectStageFormValues, User } from '../../types';
import { DatePicker } from './DatePicker';
import { Field, Input, Select, SubmitBar, Textarea } from './FormPrimitives';

type ProjectStageFormProps = {
  initialValues?: ProjectStage;
  projects: Project[];
  users: User[];
  defaultProjectId?: string;
  onSubmit: (values: ProjectStageFormValues) => Promise<void> | void;
  onCancel: () => void;
};

function getDefaultValues(projects: Project[], users: User[], defaultProjectId?: string): ProjectStageFormValues {
  const now = new Date();
  const inThreeDays = new Date(now.getTime() + 259_200_000);

  return {
    projectId: defaultProjectId ?? projects[0]?.id ?? '',
    name: '',
    stageType: 'roteiro',
    status: 'pending',
    startDate: now.toISOString(),
    endDate: inThreeDays.toISOString(),
    assigneeId: users[0]?.id,
    notes: '',
  };
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function ProjectStageForm({
  initialValues,
  projects,
  users,
  defaultProjectId,
  onSubmit,
  onCancel,
}: ProjectStageFormProps) {
  const [values, setValues] = useState<ProjectStageFormValues>(
    initialValues ?? getDefaultValues(projects, users, defaultProjectId),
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
        <Field label="Nome da etapa" required>
          <Input
            required
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
            placeholder="Ex.: Roteiro principal, di\u00e1ria 01, edi\u00e7\u00e3o final"
          />
        </Field>
        <Field label="Tipo da etapa" required>
          <Input
            required
            value={values.stageType}
            onChange={(event) => setValues((current) => ({ ...current, stageType: event.target.value }))}
            placeholder="Ex.: roteiro, capta\u00e7\u00e3o, edi\u00e7\u00e3o, color"
          />
        </Field>
        <Field label="Status">
          <Select
            value={values.status}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                status: event.target.value as ProjectStageFormValues['status'],
              }))
            }
          >
            <option value="pending">Pendente</option>
            <option value="in_progress">Em andamento</option>
            <option value="completed">Conclu\u00edda</option>
            <option value="late">Atrasada</option>
            <option value="paused">Pausada</option>
          </Select>
        </Field>
        <Field label="In\u00edcio">
          <DatePicker
            value={values.startDate}
            onChange={(date) => setValues((current) => ({ ...current, startDate: date?.toISOString() || undefined }))}
            enableTime
          />
        </Field>
        <Field label="Fim">
          <DatePicker
            value={values.endDate}
            onChange={(date) => setValues((current) => ({ ...current, endDate: date?.toISOString() || undefined }))}
            enableTime
          />
        </Field>
        <Field label={'Respons\u00e1vel'}>
          <Select
            value={values.assigneeId ?? ''}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                assigneeId: event.target.value || undefined,
              }))
            }
          >
            <option value="">{'Sem respons\u00e1vel'}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label={'Observa\u00e7\u00f5es'}>
        <Textarea
          value={values.notes ?? ''}
          onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))}
          placeholder="Depend\u00eancias, materiais pendentes, observadores ou pontos de aprova\u00e7\u00e3o."
        />
      </Field>

      <SubmitBar
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        submitLabel={initialValues ? 'Salvar etapa' : 'Criar etapa'}
      />
    </form>
  );
}
