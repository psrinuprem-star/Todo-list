import './Header.css'

export default function Header({ theme, onThemeToggle, progress, completedCount, totalCount, pendingCount }) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Daily focus board</p>
        <h1>Todo list By Prem Kumar</h1>
        <p className="hero-copy">
          Track tasks with prio
          rities, due dates, and drag-and-drop ordering in a soft yet powerful workspace.
        </p>
      </div>

      <div className="header-actions">
        <button className="theme-toggle" onClick={onThemeToggle} type="button" aria-label="Toggle dark mode">
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>

      <div className="progress-shell">
        <div className="progress-title">
          <div>
            <p className="progress-label">Today's progress</p>
            <strong>{progress}% completed</strong>
          </div>
          <span>{completedCount} / {totalCount} done</span>
        </div>
        <div className="progress-bar">
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="progress-note">
          {pendingCount} pending task{pendingCount === 1 ? '' : 's'} waiting for action.
        </p>
      </div>
    </header>
  )
}
