import { useLocation } from 'react-router-dom';
import { RiSunLine, RiMoonLine, RiFontSize2 } from 'react-icons/ri';
import { useStudy } from '../../context/StudyContext';
import styles from './Header.module.css';

const PAGE_TITLES = {
  '/dashboard':  'Dashboard',
  '/subjects':   'Subjects',
  '/tasks':      'Tasks',
  '/revision':   'Revision Planner',
  '/ai-tools':   'AI Assistant',
};

export default function Header() {
  const { theme, toggleTheme, font, setFont, fonts } = useStudy();
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'Study Companion';

  return (
    <header className={styles.header}>
      <div className={styles.titleArea}>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <div className={styles.actions}>
        {/* Font Picker */}
        <div className={styles.fontPicker}>
          <button className={styles.fontIconBtn} aria-label="Change font" id="font-picker-btn">
            <RiFontSize2 />
            <span className={styles.fontIconBtnLabel}>Font</span>
          </button>
          <div className={styles.fontDropdown} role="menu">
            <p className={styles.fontDropdownTitle}>Typography</p>
            {fonts.map(f => (
              <button
                key={f.key}
                className={`${styles.fontOption} ${font === f.key ? styles.activeFontOption : ''}`}
                onClick={() => setFont(f.key)}
                id={`font-${f.key}`}
                role="menuitem"
                aria-label={`Use ${f.label}`}
              >
                <span className={styles.fontPreviewBadge}>{f.preview}</span>
                <span className={styles.fontInfo}>
                  <span className={styles.fontLabel}>{f.label}</span>
                  <span className={styles.fontDesc}>{f.desc}</span>
                </span>
                {font === f.key && <span className={styles.activeDot} />}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Toggle */}
        <button
          className={styles.themeBtn}
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          id="theme-toggle-btn"
        >
          {theme === 'dark' ? <RiSunLine /> : <RiMoonLine />}
          <span className={styles.themeBtnLabel}>
            {theme === 'dark' ? 'Light' : 'Dark'}
          </span>
        </button>
      </div>
    </header>
  );
}
