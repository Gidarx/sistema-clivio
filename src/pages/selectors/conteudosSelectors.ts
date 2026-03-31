import { Content } from '../../types';
import { isSameDay } from '../../utils/format';
import { sortByDateAsc, sortByDateDesc } from '../../utils/workspace';

export const pipelineColumns: Content['status'][] = ['idea', 'planned', 'production', 'ready', 'late', 'published'];

export type ContentFilters = {
  query: string;
  clientFilter: string;
  channelFilter: 'all' | Content['channel'];
  assigneeFilter: string;
  statusFilter: 'all' | Content['status'];
  deadlineFilter: 'all' | 'today' | 'week' | 'late';
};

function getReferenceDate(content: Content) {
  return new Date(content.publishDate ?? content.deadline);
}

function sortOperationally(items: Content[]) {
  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 } as const;
  return [...items].sort((left, right) => {
    if (left.status === 'late' && right.status !== 'late') return -1;
    if (left.status !== 'late' && right.status === 'late') return 1;
    const priorityDelta = priorityOrder[left.priority] - priorityOrder[right.priority];
    if (priorityDelta !== 0) return priorityDelta;
    return getReferenceDate(left).getTime() - getReferenceDate(right).getTime();
  });
}

export function selectConteudosViewModel(
  contents: Content[],
  filters: ContentFilters,
  timelineDays: Date[],
  now: Date,
) {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const weekLimit = new Date(now.getTime() + 7 * 86_400_000);

  const filteredContents = sortByDateAsc<Content>(
    contents.filter((content) => {
      const matchesQuery =
        !normalizedQuery ||
        `${content.title} ${content.briefing} ${content.caption}`.toLowerCase().includes(normalizedQuery);
      const matchesClient = filters.clientFilter === 'all' || content.clientId === filters.clientFilter;
      const matchesChannel = filters.channelFilter === 'all' || content.channel === filters.channelFilter;
      const matchesAssignee = filters.assigneeFilter === 'all' || content.assigneeId === filters.assigneeFilter;
      const matchesStatus = filters.statusFilter === 'all' || content.status === filters.statusFilter;
      const referenceDate = getReferenceDate(content);
      const matchesDeadline =
        filters.deadlineFilter === 'all' ||
        (filters.deadlineFilter === 'today' && isSameDay(referenceDate, now)) ||
        (filters.deadlineFilter === 'week' && referenceDate >= now && referenceDate <= weekLimit) ||
        (filters.deadlineFilter === 'late' && referenceDate < now && !['published', 'archived'].includes(content.status));
      return matchesQuery && matchesClient && matchesChannel && matchesAssignee && matchesStatus && matchesDeadline;
    }),
    (content) => content.publishDate ?? content.deadline,
  );

  const timelineMap = timelineDays.reduce<Record<string, Content[]>>((accumulator, day) => {
    const dayKey = `${day.getFullYear()}-${`${day.getMonth() + 1}`.padStart(2, '0')}-${`${day.getDate()}`.padStart(2, '0')}`;
    accumulator[dayKey] = sortOperationally(filteredContents.filter((content) => isSameDay(getReferenceDate(content), day)));
    return accumulator;
  }, {});

  const inProgress = contents.filter((content) => content.status === 'production').length;
  const late = contents.filter((content) => content.status === 'late').length;
  const ready = contents.filter((content) => content.status === 'ready').length;

  const focusNow = sortOperationally(
    filteredContents.filter((content) => {
      const referenceDate = getReferenceDate(content);
      return content.status === 'late' || isSameDay(referenceDate, now) || (content.priority === 'urgent' && content.status !== 'published');
    }),
  ).slice(0, 8);

  const focusIds = new Set(focusNow.map((content) => content.id));

  const weekWindow = sortOperationally(
    filteredContents.filter((content) => {
      const referenceDate = getReferenceDate(content);
      return !focusIds.has(content.id) && content.status !== 'published' && referenceDate >= now && referenceDate <= weekLimit;
    }),
  ).slice(0, 10);

  const backlog = sortOperationally(
    filteredContents.filter((content) => !focusIds.has(content.id) && ['idea', 'planned'].includes(content.status)),
  ).slice(0, 10);

  const recentPublished = sortByDateDesc<Content>(
    filteredContents.filter((content) => content.status === 'published'),
    (content) => content.publishDate ?? content.deadline,
  ).slice(0, 6);

  const pipelineData = pipelineColumns.map((status) => ({
    status,
    items: sortOperationally(filteredContents.filter((content) => content.status === status)),
  }));

  const busiestPipelineStage = pipelineData.slice().sort((left, right) => right.items.length - left.items.length)[0];
  const activeFilterCount = [
    Boolean(normalizedQuery),
    filters.clientFilter !== 'all',
    filters.channelFilter !== 'all',
    filters.assigneeFilter !== 'all',
    filters.statusFilter !== 'all',
    filters.deadlineFilter !== 'all',
  ].filter(Boolean).length;

  const nextOperationalContent = sortOperationally(
    filteredContents.filter((content) => !['published', 'archived'].includes(content.status)),
  )[0];

  return {
    filteredContents,
    timelineMap,
    inProgress,
    late,
    ready,
    focusNow,
    weekWindow,
    backlog,
    recentPublished,
    pipelineData,
    busiestPipelineStage,
    activeFilterCount,
    nextOperationalContent,
  };
}
