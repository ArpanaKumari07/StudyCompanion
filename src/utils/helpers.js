// ─── UUID generator ───────────────────────────────────────────
export function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ─── Date helpers ──────────────────────────────────────────────
export function isOverdue(deadline) {
  if (!deadline) return false;
  return new Date(deadline) < new Date() && new Date(deadline).toDateString() !== new Date().toDateString();
}

export function isDueToday(deadline) {
  if (!deadline) return false;
  return new Date(deadline).toDateString() === new Date().toDateString();
}

export function daysUntil(deadline) {
  if (!deadline) return null;
  const diff = new Date(deadline) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── Priority sort value ───────────────────────────────────────
export function priorityValue(p) {
  return { High: 3, Medium: 2, Low: 1 }[p] || 0;
}

// ─── Compute task effective status ────────────────────────────
export function effectiveStatus(task) {
  if (task.status === 'Completed') return 'Completed';
  if (task.status === 'Revision') return 'Revision';
  if (isOverdue(task.deadline)) return 'Overdue';
  return 'Pending';
}

// ─── Weekly data builder (last 7 days) ────────────────────────
export function buildWeeklyData(tasks) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const count = tasks.filter(t =>
      t.status === 'Completed' && t.completedAt && t.completedAt.slice(0, 10) === key
    ).length;
    days.push({ day: label, completed: count });
  }
  return days;
}

// ─── Subject progress builder ─────────────────────────────────
export function buildSubjectProgress(subjects, tasks) {
  return subjects.map(s => {
    const subTasks = tasks.filter(t => t.subjectId === s.id);
    const done = subTasks.filter(t => t.status === 'Completed').length;
    return {
      name: s.name.length > 12 ? s.name.slice(0, 12) + '…' : s.name,
      total: subTasks.length,
      completed: done,
      color: s.color,
    };
  }).filter(s => s.total > 0);
}

// ─── Color palette for subjects ───────────────────────────────
export const SUBJECT_COLORS = [
  '#39D0D8', '#E3B341', '#F97583', '#BC8CFF',
  '#56D364', '#58A6FF', '#FF7B72', '#D2A8FF',
];

export const DIFFICULTY_COLORS = {
  Easy: 'var(--accent-green)',
  Medium: 'var(--accent-amber)',
  Hard: 'var(--accent-coral)',
};

export const TOPIC_STATUS_COLORS = {
  'Not Started': 'var(--status-not-started)',
  'In Progress': 'var(--status-in-progress)',
  'Completed': 'var(--status-completed)',
  'Needs Revision': 'var(--status-revision)',
};

export const PRIORITY_COLORS = {
  Low: 'var(--priority-low)',
  Medium: 'var(--priority-medium)',
  High: 'var(--priority-high)',
};
