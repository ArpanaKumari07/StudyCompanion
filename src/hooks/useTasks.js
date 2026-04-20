import { useCallback } from 'react';
import { useStudy } from '../context/StudyContext';
import { isOverdue, priorityValue, effectiveStatus } from '../utils/helpers';

export function useTasks() {
  const { tasks, addTask, updateTask, deleteTask, subjects } = useStudy();

  const getFilteredSortedTasks = useCallback(({
    tab = 'all',
    search = '',
    filterSubject = '',
    filterPriority = '',
    filterStatus = '',
    sortBy = 'deadline',
    sortDir = 'asc',
  } = {}) => {
    let result = [...tasks];

    // Tab filter
    if (tab === 'pending') result = result.filter(t => effectiveStatus(t) === 'Pending');
    else if (tab === 'completed') result = result.filter(t => t.status === 'Completed');
    else if (tab === 'overdue') result = result.filter(t => isOverdue(t.deadline) && t.status !== 'Completed');
    else if (tab === 'revision') result = result.filter(t => t.status === 'Revision');

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.title?.toLowerCase().includes(q) ||
        t.topicName?.toLowerCase().includes(q) ||
        t.notes?.toLowerCase().includes(q)
      );
    }

    // Filters
    if (filterSubject) result = result.filter(t => t.subjectId === filterSubject);
    if (filterPriority) result = result.filter(t => t.priority === filterPriority);
    if (filterStatus) result = result.filter(t => effectiveStatus(t) === filterStatus);

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'deadline') {
        const da = a.deadline ? new Date(a.deadline) : new Date('9999');
        const db = b.deadline ? new Date(b.deadline) : new Date('9999');
        comparison = da - db;
      } else if (sortBy === 'priority') {
        comparison = priorityValue(b.priority) - priorityValue(a.priority);
      } else if (sortBy === 'subject') {
        const sa = subjects.find(s => s.id === a.subjectId)?.name || '';
        const sb = subjects.find(s => s.id === b.subjectId)?.name || '';
        comparison = sa.localeCompare(sb);
      }
      return sortDir === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [tasks, subjects]);

  const markComplete = useCallback((id) => {
    updateTask(id, { status: 'Completed', completedAt: new Date().toISOString() });
  }, [updateTask]);

  const counts = {
    all: tasks.length,
    pending: tasks.filter(t => effectiveStatus(t) === 'Pending').length,
    completed: tasks.filter(t => t.status === 'Completed').length,
    overdue: tasks.filter(t => isOverdue(t.deadline) && t.status !== 'Completed').length,
    revision: tasks.filter(t => t.status === 'Revision').length,
  };

  return { tasks, addTask, updateTask, deleteTask, getFilteredSortedTasks, markComplete, counts };
}
