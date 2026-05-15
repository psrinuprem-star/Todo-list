import './FilterBar.css'

export default function FilterBar({ filters, activeFilter, setFilter, searchTerm, setSearchTerm, onClearCompleted }) {
  return (
    <div className="filter-bar">
      <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
        {filters.map((filter) => (
          <button
            key={filter.key}
            type="button"
            className={`filter-pill ${activeFilter === filter.key ? 'active' : ''}`}
            onClick={() => setFilter(filter.key)}
            role="tab"
            aria-selected={activeFilter === filter.key}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="filter-actions">
        <label className="search-field">
          <span className="sr-only">Search tasks</span>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search tasks"
            aria-label="Search tasks"
          />
          <span className="search-icon">🔍</span>
        </label>

        <button type="button" className="ghost-btn clear-btn" onClick={onClearCompleted}>
          Clear completed
        </button>
      </div>
    </div>
  )
}
