import { motion, AnimatePresence } from 'framer-motion';
import { RiAlertLine } from 'react-icons/ri';
import styles from './ConfirmDialog.module.css';

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            className={styles.dialog}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <div className={styles.iconRow}>
              <RiAlertLine className={styles.alertIcon} />
            </div>
            <h3 className={styles.title}>{title}</h3>
            {message && <p className={styles.message}>{message}</p>}
            <div className={styles.actions}>
              <button className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
              <button className={styles.confirmBtn} onClick={onConfirm}>Delete</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
