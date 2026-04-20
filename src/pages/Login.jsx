import { useState } from 'react';
import { motion } from 'framer-motion';
import { RiUserLine, RiLockLine, RiBookOpenLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import styles from './Login.module.css';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  // Simple hash for password — not bank-grade, but good enough for local study app
  const hashPassword = (pwd) => {
    let hash = 0;
    for (let i = 0; i < pwd.length; i++) {
      const chr = pwd.charCodeAt(i);
      hash = ((hash << 5) - hash) + chr;
      hash |= 0;
    }
    return 'h_' + Math.abs(hash).toString(36);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimName = name.trim().toLowerCase();
    const trimPwd = password.trim();

    if (!trimName || trimName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!trimPwd || trimPwd.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    const userId = 'user_' + trimName.replace(/\s+/g, '_');
    const storedUser = localStorage.getItem(`sc_account_${userId}`);
    const hashedPwd = hashPassword(trimPwd);

    if (isRegister) {
      // Register
      if (storedUser) {
        setError('This name is already taken. Try logging in instead.');
        return;
      }
      const account = {
        id: userId,
        name: name.trim(),
        passwordHash: hashedPwd,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(`sc_account_${userId}`, JSON.stringify(account));
      localStorage.setItem('sc_current_user', userId);
      onLogin(account);
    } else {
      // Login
      if (!storedUser) {
        setError('No account found. Please register first.');
        return;
      }
      const account = JSON.parse(storedUser);
      if (account.passwordHash !== hashedPwd) {
        setError('Incorrect password. Please try again.');
        return;
      }
      localStorage.setItem('sc_current_user', userId);
      onLogin(account);
    }
  };

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logo}>
            <RiBookOpenLine className={styles.logoIcon} />
          </div>
          <h1 className={styles.title}>Study Companion</h1>
          <p className={styles.subtitle}>
            {isRegister ? 'Create your account to get started' : 'Welcome back! Sign in to continue'}
          </p>
        </div>

        {/* Form */}
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label}>Your Name</label>
            <div className={styles.inputWrap}>
              <RiUserLine className={styles.inputIcon} />
              <input
                className={styles.input}
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Arjun"
                autoFocus
                id="login-name"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <RiLockLine className={styles.inputIcon} />
              <input
                className={styles.input}
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 4 characters"
                id="login-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPwd(s => !s)}
                tabIndex={-1}
              >
                {showPwd ? <RiEyeOffLine /> : <RiEyeLine />}
              </button>
            </div>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn} id="login-submit">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* Toggle */}
        <div className={styles.toggle}>
          <span className={styles.toggleText}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
          </span>
          <button
            className={styles.toggleBtn}
            onClick={() => { setIsRegister(r => !r); setError(''); }}
            id="login-toggle"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </div>

        <p className={styles.hint}>
          Your data is stored locally on this device.
        </p>
      </motion.div>
    </div>
  );
}
