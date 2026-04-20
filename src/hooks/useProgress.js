import { useMemo } from 'react';
import { useStudy } from '../context/StudyContext';
import { buildWeeklyData, buildSubjectProgress } from '../utils/helpers';

export function useProgress() {
  const { tasks, topics, subjects, revisions } = useStudy();

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.filter(t => t.status !== 'Completed' && t.status !== 'Revision').length;
    const revision = tasks.filter(t => t.status === 'Revision').length;
    const overdue = tasks.filter(t => {
      if (t.status === 'Completed') return false;
      return t.deadline && new Date(t.deadline) < new Date();
    }).length;

    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    const topicStats = {
      total: topics.length,
      completed: topics.filter(t => t.status === 'Completed').length,
      inProgress: topics.filter(t => t.status === 'In Progress').length,
      needsRevision: topics.filter(t => t.status === 'Needs Revision').length,
    };

    const upcomingRevisions = revisions.filter(r => !r.done);

    return { total, completed, pending, revision, overdue, completionPct, topicStats, upcomingRevisions };
  }, [tasks, topics, revisions]);

  const weeklyData = useMemo(() => buildWeeklyData(tasks), [tasks]);

  const subjectProgress = useMemo(() => buildSubjectProgress(subjects, tasks), [subjects, tasks]);

  const pieData = useMemo(() => {
    const { completed, pending, revision, overdue } = stats;
    const result = [];
    if (completed) result.push({ name: 'Completed', value: completed, color: 'var(--accent-green)' });
    if (pending) result.push({ name: 'Pending', value: pending, color: 'var(--accent-amber)' });
    if (revision) result.push({ name: 'Revision', value: revision, color: 'var(--accent-violet)' });
    if (overdue) result.push({ name: 'Overdue', value: overdue, color: 'var(--accent-coral)' });
    return result;
  }, [stats]);

  return { stats, weeklyData, subjectProgress, pieData };
}
