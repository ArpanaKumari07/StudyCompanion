import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Calendar from 'react-calendar';
import { RiAddLine, RiCalendarLine, RiCheckLine } from 'react-icons/ri';
import { toast } from 'react-toastify';
import { useStudy } from '../context/StudyContext';
import RevisionList from '../components/RevisionList';
import EmptyState from '../components/EmptyState';
import styles from './Revision.module.css';

const revSchema = yup.object({
  topicName: yup.string().required('Topic name is required').max(80),
  subjectId: yup.string(),
  revisionDate: yup.string().required('Revision date is required'),
});

function RevisionModal({ open, onClose, onSubmit, subjects }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(revSchema),
    defaultValues: { revisionDate: new Date().toISOString().slice(0, 10) },
  });

  const onSub = (data) => { onSubmit(data); reset(); onClose(); };

  if (!open) return null;
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div
        className={styles.modal}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <h2 className={styles.modalTitle}>Schedule Revision</h2>
        <form onSubmit={handleSubmit(onSub)} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Topic Name</label>
            <input className={styles.input} {...register('topicName')} placeholder="e.g. Binary Trees" />
            {errors.topicName && <span className={styles.error}>{errors.topicName.message}</span>}
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Subject</label>
            <select className={styles.select} {...register('subjectId')}>
              <option value="">— No Subject —</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Revision Date</label>
            <input className={styles.input} type="date" {...register('revisionDate')} />
            {errors.revisionDate && <span className={styles.error}>{errors.revisionDate.message}</span>}
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn}>Schedule</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function Revision() {
  const { revisions, addRevision, subjects } = useStudy();
  const [modalOpen, setModalOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [activeFilter, setActiveFilter] = useState('upcoming');

  // Calendar tile class for revision dates
  const tileClassName = ({ date, view }) => {
    if (view !== 'month') return null;
    const dateStr = date.toISOString().slice(0, 10);
    const hasRevision = revisions.some(r => r.revisionDate === dateStr && !r.done);
    return hasRevision ? 'revision-tile' : null;
  };

  // Filter revisions
  const today = new Date().toISOString().slice(0, 10);
  const pending = revisions.filter(r => !r.done);
  const done = revisions.filter(r => r.done);
  const overdue = revisions.filter(r => !r.done && r.revisionDate < today);
  const upcoming = revisions.filter(r => !r.done && r.revisionDate >= today);

  const selectedDateStr = calendarDate.toISOString().slice(0, 10);
  const selectedDateRevisions = revisions.filter(r => r.revisionDate === selectedDateStr);

  const handleAdd = (data) => {
    addRevision(data);
    toast.success('Revision scheduled!');
  };

  const filterOptions = [
    { key: 'upcoming', label: 'Upcoming', count: upcoming.length },
    { key: 'overdue', label: 'Overdue', count: overdue.length },
    { key: 'done', label: 'Done', count: done.length },
    { key: 'all', label: 'All', count: revisions.length },
  ];

  const displayList = {
    upcoming,
    overdue,
    done,
    all: revisions,
  }[activeFilter];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Revision Planner</h2>
          <p className={styles.sectionSub}>{pending.length} pending revision{pending.length !== 1 ? 's' : ''}</p>
        </div>
        <button className={styles.addBtn} onClick={() => setModalOpen(true)} id="add-revision-btn">
          <RiAddLine /> Schedule Revision
        </button>
      </div>

      <div className={styles.grid}>
        {/* Calendar */}
        <div className={styles.calendarCard}>
          <h3 className={styles.cardTitle}>Calendar</h3>
          <Calendar
            onChange={setCalendarDate}
            value={calendarDate}
            tileClassName={tileClassName}
          />
          {selectedDateRevisions.length > 0 && (
            <div className={styles.dayRevisions}>
              <p className={styles.dayTitle}>
                <RiCalendarLine />
                {calendarDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
              </p>
              {selectedDateRevisions.map(r => (
                <div key={r.id} className={`${styles.dayItem} ${r.done ? styles.dayDone : ''}`}>
                  <span className={styles.dayDot} />
                  {r.topicName}
                  {r.done && <span className={styles.doneTag}>Done</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revision List */}
        <div className={styles.listCard}>
          <div className={styles.filterTabs}>
            {filterOptions.map(f => (
              <button
                key={f.key}
                className={`${styles.filterTab} ${activeFilter === f.key ? styles.activeFilter : ''}`}
                onClick={() => setActiveFilter(f.key)}
              >
                {f.label} <span className={styles.filterCount}>{f.count}</span>
              </button>
            ))}
          </div>

          {displayList.length === 0 ? (
            <EmptyState
              icon={<RiCalendarLine />}
              title="No revisions here"
              description="Schedule revisions manually or complete topics to auto-schedule them."
            />
          ) : (
            <RevisionList revisions={displayList} />
          )}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <RevisionModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onSubmit={handleAdd}
            subjects={subjects}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
