import { RiFilterLine, RiCloseLine, RiArrowUpLine, RiArrowDownLine } from 'react-icons/ri';
import styles from './FilterBar.module.css';

export default function FilterBar({
  subjects = [],
  filters,
  onFilterChange,
  sortBy,
  sortDir,
  onSortChange,
  onSortDirChange,
}) {
  const hasFilters = filters.subject || filters.priority || filters.status;

  const clearAll = () => {
    onFilterChange({ subject: '', priority: '', status: '' });
  };

  return (
    <div className={styles.bar}>
      <RiFilterLine className={styles.filterIcon} />

      <select
        className={styles.select}
        value={filters.subject}
        onChange={e => onFilterChange({ ...filters, subject: e.target.value })}
        id="filter-subject"
        aria-label="Filter by subject"
      >
        <option value="">All Subjects</option>
        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      <select
        className={styles.select}
        value={filters.priority}
        onChange={e => onFilterChange({ ...filters, priority: e.target.value })}
        id="filter-priority"
        aria-label="Filter by priority"
      >
        <option value="">All Priority</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      <select
        className={styles.select}
        value={filters.status}
        onChange={e => onFilterChange({ ...filters, status: e.target.value })}
        id="filter-status"
        aria-label="Filter by status"
      >
        <option value="">All Status</option>
        <option value="Pending">Pending</option>
        <option value="Completed">Completed</option>
        <option value="Overdue">Overdue</option>
        <option value="Revision">Revision</option>
      </select>

      <div className={styles.sortGroup}>
        <select
          className={styles.select}
          value={sortBy}
          onChange={e => onSortChange(e.target.value)}
          id="sort-by"
          aria-label="Sort by"
        >
          <option value="deadline">Due Date</option>
          <option value="priority">Priority</option>
          <option value="subject">Subject</option>
        </select>
        <button
          className={styles.sortDirBtn}
          onClick={() => onSortDirChange(sortDir === 'asc' ? 'desc' : 'asc')}
          aria-label={`Sort ${sortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          {sortDir === 'asc' ? <RiArrowUpLine /> : <RiArrowDownLine />}
        </button>
      </div>

      {hasFilters && (
        <button className={styles.clearBtn} onClick={clearAll} aria-label="Clear all filters">
          <RiCloseLine /> Clear
        </button>
      )}
    </div>
  );
}
