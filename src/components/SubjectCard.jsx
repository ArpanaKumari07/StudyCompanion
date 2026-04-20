import { useState } from 'react';
import { motion } from 'framer-motion';
import { RiEditLine, RiDeleteBinLine, RiBookOpenLine, RiArrowRightLine } from 'react-icons/ri';
import styles from './SubjectCard.module.css';

export default function SubjectCard({ subject, topicCount, onEdit, onDelete, onSelect }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className={styles.card}
      style={{ '--subject-color': subject.color }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={styles.colorBar} />
      <div className={styles.body}>
        <div className={styles.header}>
          <div className={styles.iconWrap} style={{ background: subject.color + '22', color: subject.color }}>
            <RiBookOpenLine />
          </div>
          <div className={styles.actions}>
            <button className={styles.actionBtn} onClick={() => onEdit(subject)} aria-label="Edit subject">
              <RiEditLine />
            </button>
            <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => onDelete(subject.id)} aria-label="Delete subject">
              <RiDeleteBinLine />
            </button>
          </div>
        </div>

        <h3 className={styles.name}>{subject.name}</h3>
        {subject.description && (
          <p className={styles.description}>{subject.description}</p>
        )}

        <div className={styles.footer}>
          <span className={styles.topicCount}>
            {topicCount} {topicCount === 1 ? 'topic' : 'topics'}
          </span>
          <button className={styles.viewBtn} onClick={() => onSelect(subject.id)}>
            View Topics <RiArrowRightLine />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
