import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { uuidv4 } from '../utils/helpers';
import { addDays, format } from 'date-fns';

const StudyContext = createContext(null);

const FONTS = [
  { key: 'inter',     label: 'Inter',          preview: 'Aa', desc: 'Clean & professional' },
  { key: 'poppins',   label: 'Poppins',         preview: 'Aa', desc: 'Rounded & friendly'   },
  { key: 'system',    label: 'System UI',       preview: 'Aa', desc: 'Native OS font'        },
  { key: 'jetbrains', label: 'JetBrains Mono',  preview: '<>', desc: 'Developer style'       },
];

export { FONTS };

// ─── Scoped localStorage helpers ──────────────────────────────────
function userKey(userId, key) {
  return `sc_${userId}_${key}`;
}

function loadJSON(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

export function StudyProvider({ children, user }) {
  const uid = user?.id || 'guest';

  // ─── Theme (global, not per-user) ─────────────────────────────
  const [theme, setTheme] = useState(() => localStorage.getItem('sc_theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sc_theme', theme);
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // ─── Font (global) ────────────────────────────────────────────
  const [font, setFont] = useState(() => localStorage.getItem('sc_font') || 'inter');
  useEffect(() => {
    document.documentElement.setAttribute('data-font', font);
    localStorage.setItem('sc_font', font);
  }, [font]);

  // ─── Subjects (per-user) ──────────────────────────────────────
  const [subjects, setSubjects] = useState(() => loadJSON(userKey(uid, 'subjects')));
  useEffect(() => localStorage.setItem(userKey(uid, 'subjects'), JSON.stringify(subjects)), [subjects, uid]);

  const addSubject = useCallback((data) => {
    const s = { id: uuidv4(), ...data, createdAt: new Date().toISOString() };
    setSubjects(prev => [...prev, s]); return s;
  }, []);
  const updateSubject = useCallback((id, data) =>
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...data } : s)), []);
  const deleteSubject = useCallback((id) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    setTopics(prev => prev.filter(t => t.subjectId !== id));
    setTasks(prev => prev.filter(t => t.subjectId !== id));
  }, []);

  // ─── Topics (per-user) ───────────────────────────────────────
  const [topics, setTopics] = useState(() => loadJSON(userKey(uid, 'topics')));
  useEffect(() => localStorage.setItem(userKey(uid, 'topics'), JSON.stringify(topics)), [topics, uid]);

  const addTopic = useCallback((data) => {
    const t = { id: uuidv4(), ...data, createdAt: new Date().toISOString() };
    setTopics(prev => [...prev, t]); return t;
  }, []);
  const updateTopic = useCallback((id, data) => {
    setTopics(prev => prev.map(t => {
      if (t.id !== id) return t;
      if (data.status === 'Completed' && t.status !== 'Completed') {
        const revDate = format(addDays(new Date(), 3), 'yyyy-MM-dd');
        setRevisions(prev2 => {
          if (prev2.find(r => r.topicId === id)) return prev2;
          return [...prev2, { id: uuidv4(), topicId: id, topicName: t.name, subjectId: t.subjectId, revisionDate: revDate, done: false }];
        });
      }
      return { ...t, ...data };
    }));
  }, []);
  const deleteTopic = useCallback((id) => {
    setTopics(prev => prev.filter(t => t.id !== id));
    setRevisions(prev => prev.filter(r => r.topicId !== id));
  }, []);

  // ─── Tasks (per-user) ────────────────────────────────────────
  const [tasks, setTasks] = useState(() => loadJSON(userKey(uid, 'tasks')));
  useEffect(() => localStorage.setItem(userKey(uid, 'tasks'), JSON.stringify(tasks)), [tasks, uid]);

  const addTask = useCallback((data) => {
    const t = { id: uuidv4(), ...data, createdAt: new Date().toISOString() };
    setTasks(prev => [...prev, t]); return t;
  }, []);
  const updateTask = useCallback((id, data) =>
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t)), []);
  const deleteTask = useCallback((id) =>
    setTasks(prev => prev.filter(t => t.id !== id)), []);

  // ─── Revisions (per-user) ────────────────────────────────────
  const [revisions, setRevisions] = useState(() => loadJSON(userKey(uid, 'revisions')));
  useEffect(() => localStorage.setItem(userKey(uid, 'revisions'), JSON.stringify(revisions)), [revisions, uid]);

  const addRevision = useCallback((data) => {
    const r = { id: uuidv4(), ...data, done: false };
    setRevisions(prev => [...prev, r]); return r;
  }, []);
  const updateRevision = useCallback((id, data) =>
    setRevisions(prev => prev.map(r => r.id === id ? { ...r, ...data } : r)), []);
  const deleteRevision = useCallback((id) =>
    setRevisions(prev => prev.filter(r => r.id !== id)), []);

  return (
    <StudyContext.Provider value={{
      theme, toggleTheme,
      font, setFont, fonts: FONTS,
      user,
      subjects, addSubject, updateSubject, deleteSubject,
      topics, addTopic, updateTopic, deleteTopic,
      tasks, addTask, updateTask, deleteTask,
      revisions, addRevision, updateRevision, deleteRevision,
    }}>
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
