import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { RiAddLine, RiTaskLine } from 'react-icons/ri';
import { toast } from 'react-toastify';
import { useTasks } from '../hooks/useTasks';
import { useSubjects } from '../hooks/useSubjects';
import TaskCard from '../components/TaskCard';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { useDebounce } from '../hooks/useDebounce';
import styles from './Tasks.module.css';

const TABS = [
  { key: 'all', label: 'All Tasks' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'revision', label: 'Revision' },
];

const taskSchema = yup.object({
  title: yup.string().required('Task title is required').max(100),
  subjectId: yup.string(),
  topicName: yup.string().max(80),
  deadline: yup.string(),
  priority: yup.string().oneOf(['Low', 'Medium', 'High']).required(),
  status: yup.string().oneOf(['Pending', 'Revision', 'Completed']).required(),
  notes: yup.string().max(300),
});

function TaskModal({ open, onClose, onSubmit, editData, subjects }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(taskSchema),
    defaultValues: editData || { priority: 'Medium', status: 'Pending' },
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
        <h2 className={styles.modalTitle}>{editData ? 'Edit Task' : 'New Task'}</h2>
        <form onSubmit={handleSubmit(onSub)} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Task Title</label>
            <input className={styles.input} {...register('title')} placeholder="e.g. Solve 10 binary tree problems" />
            {errors.title && <span className={styles.error}>{errors.title.message}</span>}
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label className={styles.label}>Subject</label>
              <select className={styles.select} {...register('subjectId')}>
                <option value="">— No Subject —</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Topic</label>
              <input className={styles.input} {...register('topicName')} placeholder="e.g. Binary Trees" />
            </div>
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label className={styles.label}>Deadline</label>
              <input className={styles.input} type="date" {...register('deadline')} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Priority</label>
              <select className={styles.select} {...register('priority')}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <select className={styles.select} {...register('status')}>
              <option value="Pending">Pending</option>
              <option value="Revision">Revision</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Notes</label>
            <textarea className={styles.textarea} {...register('notes')} placeholder="Additional notes..." rows={2} />
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn}>{editData ? 'Save Changes' : 'Create Task'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, getFilteredSortedTasks, markComplete, counts } = useTasks();
  const { subjects } = useSubjects();

  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ subject: '', priority: '', status: '' });
  const [sortBy, setSortBy] = useState('deadline');
  const [sortDir, setSortDir] = useState('asc');
  const [taskModal, setTaskModal] = useState({ open: false, edit: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: '' });

  const debouncedSearch = useDebounce(search, 300);

  const filteredTasks = getFilteredSortedTasks({
    tab: activeTab,
    search: debouncedSearch,
    filterSubject: filters.subject,
    filterPriority: filters.priority,
    filterStatus: filters.status,
    sortBy,
    sortDir,
  });

  const handleSubmit = (data) => {
    if (taskModal.edit) {
      updateTask(taskModal.edit.id, data);
      toast.success('Task updated');
    } else {
      addTask(data);
      toast.success('Task created');
    }
  };

  const handleComplete = (id) => {
    markComplete(id);
    toast.success('Task marked complete!');
  };

  const handleDelete = () => {
    deleteTask(deleteDialog.id);
    toast.success('Task deleted');
    setDeleteDialog({ open: false, id: '' });
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Study Tasks</h2>
          <p className={styles.sectionSub}>{tasks.length} task{tasks.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className={styles.addBtn} onClick={() => setTaskModal({ open: true, edit: null })} id="add-task-btn">
          <RiAddLine /> New Task
        </button>
      </div>

      {/* Tabs */}
      <div className={styles.tabs} role="tablist">
        {TABS.map(tab => (
          <button
            key={tab.key}
            className={`${styles.tab} ${activeTab === tab.key ? styles.activeTab : ''}`}
            onClick={() => setActiveTab(tab.key)}
            role="tab"
            aria-selected={activeTab === tab.key}
            id={`tab-${tab.key}`}
          >
            {tab.label}
            <span className={styles.tabCount}>{counts[tab.key]}</span>
          </button>
        ))}
      </div>

      {/* Search + Filter */}
      <div className={styles.controlsRow}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search tasks, topics..." />
      </div>
      <FilterBar
        subjects={subjects}
        filters={filters}
        onFilterChange={setFilters}
        sortBy={sortBy}
        sortDir={sortDir}
        onSortChange={setSortBy}
        onSortDirChange={setSortDir}
      />

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<RiTaskLine />}
          title="No tasks found"
          description={tasks.length === 0 ? 'Create your first study task to get started.' : 'Try adjusting filters or search terms.'}
          action={tasks.length === 0 && (
            <button className={styles.addBtn} onClick={() => setTaskModal({ open: true, edit: null })}>
              <RiAddLine /> Create Task
            </button>
          )}
        />
      ) : (
        <div className={styles.taskGrid}>
          <AnimatePresence>
            {filteredTasks.map(task => {
              const subject = subjects.find(s => s.id === task.subjectId);
              return (
                <TaskCard
                  key={task.id}
                  task={task}
                  subjectName={subject?.name}
                  subjectColor={subject?.color}
                  onEdit={(t) => setTaskModal({ open: true, edit: t })}
                  onDelete={(id) => setDeleteDialog({ open: true, id })}
                  onComplete={handleComplete}
                />
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {taskModal.open && (
          <TaskModal
            open={taskModal.open}
            onClose={() => setTaskModal({ open: false, edit: null })}
            onSubmit={handleSubmit}
            editData={taskModal.edit}
            subjects={subjects}
          />
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={deleteDialog.open}
        title="Delete Task?"
        message="This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ open: false, id: '' })}
      />
    </div>
  );
}
