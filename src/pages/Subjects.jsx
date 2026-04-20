import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { RiAddLine, RiArrowLeftLine, RiBookOpenLine } from 'react-icons/ri';
import { toast } from 'react-toastify';
import { useSubjects } from '../hooks/useSubjects';
import SubjectCard from '../components/SubjectCard';
import TopicCard from '../components/TopicCard';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { SUBJECT_COLORS } from '../utils/helpers';
import styles from './Subjects.module.css';

// ─── Validation schemas ───────────────────────────────────────
const subjectSchema = yup.object({
  name: yup.string().required('Subject name is required').max(50),
  description: yup.string().max(200),
  color: yup.string().required(),
});

const topicSchema = yup.object({
  name: yup.string().required('Topic name is required').max(80),
  difficulty: yup.string().oneOf(['Easy', 'Medium', 'Hard']).required(),
  status: yup.string().oneOf(['Not Started', 'In Progress', 'Completed', 'Needs Revision']).required(),
  notes: yup.string().max(500),
});

// ─── Subject Form Modal ───────────────────────────────────────
function SubjectModal({ open, onClose, onSubmit, editData }) {
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm({
    resolver: yupResolver(subjectSchema),
    defaultValues: editData || { color: SUBJECT_COLORS[0] },
  });
  const selectedColor = watch('color');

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
        <h2 className={styles.modalTitle}>{editData ? 'Edit Subject' : 'New Subject'}</h2>
        <form onSubmit={handleSubmit(onSub)} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Subject Name</label>
            <input className={styles.input} {...register('name')} placeholder="e.g. Computer Science" />
            {errors.name && <span className={styles.error}>{errors.name.message}</span>}
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Description</label>
            <textarea className={styles.textarea} {...register('description')} placeholder="Brief description..." rows={3} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Color Label</label>
            <div className={styles.colorGrid}>
              {SUBJECT_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  className={`${styles.colorSwatch} ${selectedColor === c ? styles.selectedSwatch : ''}`}
                  style={{ background: c }}
                  onClick={() => setValue('color', c)}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn}>{editData ? 'Save Changes' : 'Create Subject'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Topic Form Modal ─────────────────────────────────────────
function TopicModal({ open, onClose, onSubmit, editData }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(topicSchema),
    defaultValues: editData || { difficulty: 'Medium', status: 'Not Started' },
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
        <h2 className={styles.modalTitle}>{editData ? 'Edit Topic' : 'New Topic'}</h2>
        <form onSubmit={handleSubmit(onSub)} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Topic Name</label>
            <input className={styles.input} {...register('name')} placeholder="e.g. Binary Trees" />
            {errors.name && <span className={styles.error}>{errors.name.message}</span>}
          </div>
          <div className={styles.row2}>
            <div className={styles.field}>
              <label className={styles.label}>Difficulty</label>
              <select className={styles.select} {...register('difficulty')}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Status</label>
              <select className={styles.select} {...register('status')}>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Needs Revision">Needs Revision</option>
              </select>
            </div>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Notes</label>
            <textarea className={styles.textarea} {...register('notes')} placeholder="Study notes, key points..." rows={3} />
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn}>{editData ? 'Save Changes' : 'Add Topic'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────
export default function Subjects() {
  const { subjects, addSubject, updateSubject, deleteSubject, topics, addTopic, updateTopic, deleteTopic, getTopicsForSubject } = useSubjects();

  const [subjectModal, setSubjectModal] = useState({ open: false, edit: null });
  const [topicModal, setTopicModal] = useState({ open: false, edit: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', id: '' });
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);
  const subjectTopics = selectedSubjectId ? getTopicsForSubject(selectedSubjectId) : [];

  // ─── Subject handlers ───────────────────────────────
  const handleSubjectSubmit = (data) => {
    if (subjectModal.edit) {
      updateSubject(subjectModal.edit.id, data);
      toast.success('Subject updated');
    } else {
      addSubject(data);
      toast.success('Subject created');
    }
  };

  const handleDeleteSubject = (id) => {
    deleteSubject(id);
    if (selectedSubjectId === id) setSelectedSubjectId(null);
    toast.success('Subject deleted');
    setDeleteDialog({ open: false, type: '', id: '' });
  };

  // ─── Topic handlers ─────────────────────────────────
  const handleTopicSubmit = (data) => {
    if (topicModal.edit) {
      updateTopic(topicModal.edit.id, data);
      toast.success('Topic updated');
    } else {
      addTopic({ ...data, subjectId: selectedSubjectId });
      toast.success('Topic added');
    }
  };

  const handleTopicStatusChange = (id, status) => {
    updateTopic(id, { status });
    if (status === 'Completed') toast.success('Topic completed! Revision scheduled in 3 days.');
  };

  const confirmDelete = (type, id) => setDeleteDialog({ open: true, type, id });
  const handleConfirmDelete = () => {
    if (deleteDialog.type === 'subject') handleDeleteSubject(deleteDialog.id);
    else if (deleteDialog.type === 'topic') {
      deleteTopic(deleteDialog.id);
      toast.success('Topic deleted');
      setDeleteDialog({ open: false, type: '', id: '' });
    }
  };

  return (
    <div className={styles.page}>
      {/* Subject list view */}
      {!selectedSubjectId && (
        <>
          <div className={styles.pageHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Subjects</h2>
              <p className={styles.sectionSub}>{subjects.length} subject{subjects.length !== 1 ? 's' : ''}</p>
            </div>
            <button
              className={styles.addBtn}
              onClick={() => setSubjectModal({ open: true, edit: null })}
              id="add-subject-btn"
            >
              <RiAddLine /> New Subject
            </button>
          </div>

          {subjects.length === 0 ? (
            <EmptyState
              icon={<RiBookOpenLine />}
              title="No subjects yet"
              description="Create your first subject to start organizing your study material."
              action={
                <button className={styles.addBtn} onClick={() => setSubjectModal({ open: true, edit: null })}>
                  <RiAddLine /> Create Subject
                </button>
              }
            />
          ) : (
            <div className={styles.subjectGrid}>
              <AnimatePresence>
                {subjects.map(subject => (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    topicCount={getTopicsForSubject(subject.id).length}
                    onEdit={(s) => setSubjectModal({ open: true, edit: s })}
                    onDelete={(id) => confirmDelete('subject', id)}
                    onSelect={setSelectedSubjectId}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      )}

      {/* Topics view for selected subject */}
      {selectedSubjectId && selectedSubject && (
        <>
          <div className={styles.pageHeader}>
            <div className={styles.backRow}>
              <button className={styles.backBtn} onClick={() => setSelectedSubjectId(null)}>
                <RiArrowLeftLine /> Subjects
              </button>
              <div
                className={styles.subjectChip}
                style={{ background: selectedSubject.color + '22', color: selectedSubject.color, borderColor: selectedSubject.color + '44' }}
              >
                {selectedSubject.name}
              </div>
            </div>
            <button
              className={styles.addBtn}
              onClick={() => setTopicModal({ open: true, edit: null })}
              id="add-topic-btn"
            >
              <RiAddLine /> Add Topic
            </button>
          </div>

          {subjectTopics.length === 0 ? (
            <EmptyState
              icon={<RiBookOpenLine />}
              title="No topics yet"
              description="Add topics to this subject to track your progress."
              action={
                <button className={styles.addBtn} onClick={() => setTopicModal({ open: true, edit: null })}>
                  <RiAddLine /> Add Topic
                </button>
              }
            />
          ) : (
            <div className={styles.topicGrid}>
              <AnimatePresence>
                {subjectTopics.map(topic => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    subjectColor={selectedSubject.color}
                    onEdit={(t) => setTopicModal({ open: true, edit: t })}
                    onDelete={(id) => confirmDelete('topic', id)}
                    onStatusChange={handleTopicStatusChange}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <AnimatePresence>
        {subjectModal.open && (
          <SubjectModal
            open={subjectModal.open}
            onClose={() => setSubjectModal({ open: false, edit: null })}
            onSubmit={handleSubjectSubmit}
            editData={subjectModal.edit}
          />
        )}
        {topicModal.open && (
          <TopicModal
            open={topicModal.open}
            onClose={() => setTopicModal({ open: false, edit: null })}
            onSubmit={handleTopicSubmit}
            editData={topicModal.edit}
          />
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={deleteDialog.open}
        title={`Delete ${deleteDialog.type}?`}
        message={deleteDialog.type === 'subject'
          ? 'This will also delete all topics and tasks for this subject. This action cannot be undone.'
          : 'This will remove the topic and its revision schedule.'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, type: '', id: '' })}
      />
    </div>
  );
}
