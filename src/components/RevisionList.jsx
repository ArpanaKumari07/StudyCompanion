import { motion } from 'framer-motion';
import { RiCheckLine, RiDeleteBinLine, RiCalendarLine } from 'react-icons/ri';
import { formatDate } from '../utils/helpers';
import { useStudy } from '../context/StudyContext';
import styles from './RevisionList.module.css';

export default function RevisionList({ revisions, compact = false }) {
  const { updateRevision, deleteRevision, subjects } = useStudy();

  if (!revisions.length) {
    return <p className={styles.empty}>No upcoming revisions.</p>;
  }

  return (
    <ul className={styles.list}>
      {revisions.map(r => {
        const subject = subjects.find(s => s.id === r.subjectId);
        const isToday = r.revisionDate === new Date().toISOString().slice(0, 10);
        const isPast = r.revisionDate < new Date().toISOString().slice(0, 10);

        return (
          <motion.li
            key={r.id}
            className={`${styles.item} ${r.done ? styles.done : ''} ${isPast && !r.done ? styles.overdue : ''}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            layout
          >
            <div className={styles.dot} style={{ background: subject?.color || 'var(--accent-teal)' }} />
            <div className={styles.info}>
              <span className={styles.topicName}>{r.topicName}</span>
              {!compact && subject && (
                <span className={styles.subjectName}>{subject.name}</span>
              )}
              <span className={styles.date}>
                <RiCalendarLine />
                {isToday ? 'Today' : formatDate(r.revisionDate)}
                {isPast && !r.done && <span className={styles.overdueTag}> — Overdue</span>}
              </span>
            </div>
            {!r.done && (
              <button
                className={styles.doneBtn}
                onClick={() => updateRevision(r.id, { done: true })}
                aria-label="Mark revision done"
              >
                <RiCheckLine />
              </button>
            )}
            {r.done && <span className={styles.doneTag}>Done</span>}
            {!compact && (
              <button
                className={styles.deleteBtn}
                onClick={() => deleteRevision(r.id)}
                aria-label="Delete revision"
              >
                <RiDeleteBinLine />
              </button>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}
