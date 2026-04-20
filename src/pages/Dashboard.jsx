import { motion } from 'framer-motion';
import { RiTaskLine, RiCheckLine, RiTimeLine, RiRefreshLine, RiAlertLine } from 'react-icons/ri';
import { useProgress } from '../hooks/useProgress';
import { useStudy } from '../context/StudyContext';
import { SubjectProgressChart, CompletionPieChart, WeeklyChart } from '../components/ProgressChart';
import RevisionList from '../components/RevisionList';
import styles from './Dashboard.module.css';

const STAT_CARDS = [
  { key: 'total', label: 'Total Tasks', icon: RiTaskLine, color: 'var(--accent-teal)' },
  { key: 'completed', label: 'Completed', icon: RiCheckLine, color: 'var(--accent-green)' },
  { key: 'pending', label: 'Pending', icon: RiTimeLine, color: 'var(--accent-amber)' },
  { key: 'revision', label: 'Revision', icon: RiRefreshLine, color: 'var(--accent-violet)' },
  { key: 'overdue', label: 'Overdue', icon: RiAlertLine, color: 'var(--accent-coral)' },
];

export default function Dashboard() {
  const { stats, weeklyData, subjectProgress, pieData } = useProgress();
  const { revisions } = useStudy();
  const upcomingRevisions = revisions.filter(r => !r.done).slice(0, 5);

  return (
    <div className={styles.page}>
      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        {STAT_CARDS.map(({ key, label, icon: Icon, color }, i) => (
          <motion.div
            key={key}
            className={styles.statCard}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <div className={styles.statIcon} style={{ color, background: color + '18' }}>
              <Icon />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats[key]}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
            <div className={styles.statAccent} style={{ background: color }} />
          </motion.div>
        ))}
      </div>

      {/* Completion percentage */}
      <motion.div
        className={styles.completionBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className={styles.completionHeader}>
          <span className={styles.completionLabel}>Overall Completion</span>
          <span className={styles.completionPct}>{stats.completionPct}%</span>
        </div>
        <div className={styles.progressTrack}>
          <motion.div
            className={styles.progressFill}
            initial={{ width: 0 }}
            animate={{ width: `${stats.completionPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
          />
        </div>
      </motion.div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Subject Progress</h2>
          <SubjectProgressChart data={subjectProgress} />
        </div>
        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Task Breakdown</h2>
          <CompletionPieChart data={pieData} />
        </div>
      </div>

      {/* Weekly + Revisions */}
      <div className={styles.bottomRow}>
        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Weekly Productivity</h2>
          <WeeklyChart data={weeklyData} />
        </div>
        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Upcoming Revisions</h2>
          <RevisionList revisions={upcomingRevisions} compact />
        </div>
      </div>
    </div>
  );
}
