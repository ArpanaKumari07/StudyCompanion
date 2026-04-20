import { NavLink } from 'react-router-dom';
import {
  RiDashboardLine, RiBookOpenLine, RiTaskLine,
  RiCalendarLine, RiRobotLine, RiLogoutBoxRLine, RiUserLine,
} from 'react-icons/ri';
import { useStudy } from '../../context/StudyContext';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: RiDashboardLine, label: 'Dashboard' },
  { to: '/subjects',  icon: RiBookOpenLine,  label: 'Subjects'  },
  { to: '/tasks',     icon: RiTaskLine,      label: 'Tasks'     },
  { to: '/revision',  icon: RiCalendarLine,  label: 'Revision'  },
  { to: '/ai-tools',  icon: RiRobotLine,     label: 'AI Tools'  },
];

export default function Sidebar({ collapsed, onToggle, onLogout }) {
  const { user } = useStudy();
  const displayName = user?.name || 'Student';

  return (
    <>
      {/* ── Desktop / Tablet sidebar ─────────────────────────── */}
      <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>SC</span>
          {!collapsed && <span className={styles.brandText}>StudyComp</span>}
        </div>

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon className={styles.navIcon} />
              {!collapsed && <span className={styles.navLabel}>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div className={styles.sidebarFooter}>
          {!collapsed && (
            <div className={styles.userInfo}>
              <div className={styles.userAvatar}>
                <RiUserLine />
              </div>
              <div className={styles.userName}>{displayName}</div>
            </div>
          )}
          <button
            className={styles.logoutBtn}
            onClick={onLogout}
            title="Sign out"
            id="logout-btn"
          >
            <RiLogoutBoxRLine />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ── Mobile bottom navigation ──────────────────────────── */}
      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.bottomNavItem} ${isActive ? styles.bottomNavActive : ''}`
            }
          >
            <Icon className={styles.bottomNavIcon} />
            <span className={styles.bottomNavLabel}>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
