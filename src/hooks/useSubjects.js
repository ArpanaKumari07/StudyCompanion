import { useCallback } from 'react';
import { useStudy } from '../context/StudyContext';

export function useSubjects() {
  const {
    subjects, addSubject, updateSubject, deleteSubject,
    topics, addTopic, updateTopic, deleteTopic,
  } = useStudy();

  const getTopicsForSubject = useCallback((subjectId) => {
    return topics.filter(t => t.subjectId === subjectId);
  }, [topics]);

  const getSubjectById = useCallback((id) => {
    return subjects.find(s => s.id === id);
  }, [subjects]);

  const getTopicById = useCallback((id) => {
    return topics.find(t => t.id === id);
  }, [topics]);

  const searchTopics = useCallback((query) => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return topics.filter(t =>
      t.name?.toLowerCase().includes(q) ||
      t.notes?.toLowerCase().includes(q)
    );
  }, [topics]);

  return {
    subjects, addSubject, updateSubject, deleteSubject,
    topics, addTopic, updateTopic, deleteTopic,
    getTopicsForSubject, getSubjectById, getTopicById, searchTopics,
  };
}
