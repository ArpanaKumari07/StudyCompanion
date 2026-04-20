import { motion } from 'framer-motion';
import { RiEditLine, RiDeleteBinLine } from 'react-icons/ri';
import { DIFFICULTY_COLORS, TOPIC_STATUS_COLORS } from '../utils/helpers';
import styles from './TopicCard.module.css';

const STATUS_OPTIONS = ['Not Started', 'In Progress', 'Completed', 'Needs Revision'];

export default function TopicCard({ topic, subjectColor, onEdit, onDelete, onStatusChange }) {
  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      style={{ '--left-color': subjectColor }}
    >
      <div className={styles.leftBar} />
      <div className={styles.body}>
        <div className={styles.header}>
          <div className={styles.meta}>
            <span
              className={styles.difficulty}
              style={{ color: DIFFICULTY_COLORS[topic.difficulty] }}
            >
              {topic.difficulty || 'Medium'}
            </span>
          </div>
          <div className={styles.actions}>
            <button className={styles.actionBtn} onClick={() => onEdit(topic)} aria-label="Edit topic">
              <RiEditLine />
            </button>
            <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => onDelete(topic.id)} aria-label="Delete topic">
              <RiDeleteBinLine />
            </button>
          </div>
        </div>

        <h4 className={styles.name}>{topic.name}</h4>
        {topic.notes && <p className={styles.notes}>{topic.notes}</p>}

        <div className={styles.footer}>
          <select
            className={styles.statusSelect}
            value={topic.status || 'Not Started'}
            onChange={e => onStatusChange(topic.id, e.target.value)}
            style={{ color: TOPIC_STATUS_COLORS[topic.status] }}
            aria-label="Change topic status"
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
}
