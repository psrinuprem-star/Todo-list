import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import './TaskCard.css'

function formatDate(dateString) {
  if (!dateString) {
    return 'Not set'
  }

  const date = new Date(dateString)
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  return (
    <article
      ref={setNodeRef}
      className={`task-card ${task.completed ? 'task-completed' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.92 : 1,
      }}
    >
      <div className="task-card-top">
        <button
          type="button"
          className={`toggle-button ${task.completed ? 'completed' : ''}`}
          onClick={() => onToggle(task.id)}
          aria-label={`Mark ${task.title} ${task.completed ? 'incomplete' : 'complete'}`}
        >
          <span className="toggle-icon">✓</span>
        </button>

        <div className="task-copy">
          <div className="task-meta-row">
            <span className={`priority-chip priority-${task.priority.toLowerCase()}`}>
              {task.priority}
            </span>
            <button
              type="button"
              className="drag-handle"
              {...attributes}
              {...listeners}
              aria-label="Drag task to reorder"
            >
              <span>⋮⋮</span>
            </button>
          </div>
          <h3>{task.title}</h3>
          <p>{task.description || 'No description added.'}</p>
        </div>
      </div>

      <div className="task-details">
        <div>
          <span className="detail-label">Due</span>
          <p>{formatDate(task.dueDate)}</p>
        </div>
        <div>
          <span className="detail-label">Created</span>
          <p>{formatDate(task.createdAt)}</p>
        </div>
      </div>

      <div className="task-actions">
        <button type="button" className="ghost-btn" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="ghost-btn danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </article>
  )
}
