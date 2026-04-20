import { RiSearchLine, RiCloseLine } from 'react-icons/ri';
import styles from './SearchBar.module.css';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className={styles.wrapper}>
      <RiSearchLine className={styles.icon} />
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        id="global-search"
        aria-label="Search"
      />
      {value && (
        <button className={styles.clearBtn} onClick={() => onChange('')} aria-label="Clear search">
          <RiCloseLine />
        </button>
      )}
    </div>
  );
}
