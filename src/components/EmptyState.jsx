import './EmptyState.css'

export default function EmptyState({ searchTerm, activeFilter, onResetSearch }) {
  const emptyTitle = searchTerm
    ? 'No matching tasks'
    : activeFilter === 'all'
    ? 'Your task list is empty'
    : `No ${activeFilter} tasks yet`

  return (
    <div className="empty-state">
      <div className="empty-illustration" aria-hidden="true">📝</div>
      <h3>{emptyTitle}</h3>
      <p>
        {searchTerm
          ? 'Try changing the search keywords or clear the filter.'
          : 'Create a new task to organize priorities, due dates, and deadlines.'}
      </p>
      {searchTerm && (
        <button type="button" className="primary-btn" onClick={onResetSearch}>
          Reset search
        </button>
      )}
    </div>
  )
}
