import { motion } from 'framer-motion';
import { RiEditLine, RiDeleteBinLine, RiCheckLine, RiCalendarLine, RiTimeLine } from 'react-icons/ri';
import { formatDate, daysUntil, isOverdue, isDueToday, PRIORITY_COLORS } from '../utils/helpers';
import styles from './TaskCard.module.css';

export default function TaskCard({ task, subjectName, subjectColor, onEdit, onDelete, onComplete }) {
  const overdue = isOverdue(task.deadline) && task.status !== 'Completed';
  const dueToday = isDueToday(task.deadline) && task.status !== 'Completed';
  const days = daysUntil(task.deadline);

  const getDeadlineLabel = () => {
    if (!task.deadline) return null;
    if (task.status === 'Completed') return `Done`;
    if (overdue) return `${Math.abs(days)}d overdue`;
    if (dueToday) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `${days}d left`;
  };

  const deadlineLabel = getDeadlineLabel();

  return (
    <motion.div
      className={`${styles.card} ${overdue ? styles.overdue : ''} ${task.status === 'Completed' ? styles.completed : ''}`}
      style={{ '--subject-color': subjectColor || 'var(--accent-teal)' }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
    >
      <div className={styles.priorityBar} style={{ background: PRIORITY_COLORS[task.priority] }} />

      <div className={styles.body}>
        <div className={styles.header}>
          <div className={styles.labels}>
            {subjectName && (
              <span className={styles.subject} style={{ color: subjectColor, borderColor: subjectColor + '44', background: subjectColor + '11' }}>
                {subjectName}
              </span>
            )}
            <span className={styles.priority} style={{ color: PRIORITY_COLORS[task.priority] }}>
              {task.priority}
            </span>
          </div>
          <div className={styles.actions}>
            {task.status !== 'Completed' && (
              <button className={`${styles.actionBtn} ${styles.check}`} onClick={() => onComplete(task.id)} aria-label="Mark complete">
                <RiCheckLine />
              </button>
            )}
            <button className={styles.actionBtn} onClick={() => onEdit(task)} aria-label="Edit task">
              <RiEditLine />
            </button>
            <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => onDelete(task.id)} aria-label="Delete task">
              <RiDeleteBinLine />
            </button>
          </div>
        </div>

        <h3 className={styles.title}>{task.title}</h3>
        {task.topicName && <p className={styles.topic}>{task.topicName}</p>}

        <div className={styles.footer}>
          <div className={styles.statusBadge} data-status={task.status}>
            {task.status}
          </div>
          {deadlineLabel && (
            <span className={`${styles.deadline} ${overdue ? styles.deadlineOverdue : ''} ${dueToday ? styles.deadlineToday : ''}`}>
              <RiCalendarLine />
              {formatDate(task.deadline)} · {deadlineLabel}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
