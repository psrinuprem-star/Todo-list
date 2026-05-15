import { useEffect, useState } from 'react'
import './TaskForm.css'

const PRIORITY_OPTIONS = [
  { value: 'High', label: 'High priority' },
  { value: 'Medium', label: 'Medium priority' },
  { value: 'Low', label: 'Low priority' },
]

function formatLocalDate(dateString) {
  if (!dateString) {
    return ''
  }
  return dateString.slice(0, 16)
}

export default function TaskForm({ onSave, editingTask, onCancel, titleInputRef }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title)
      setDescription(editingTask.description)
      setDueDate(formatLocalDate(editingTask.dueDate) || '')
      setPriority(editingTask.priority)
      return
    }

    setTitle('')
    setDescription('')
    setDueDate('')
    setPriority('Medium')
  }, [editingTask])

  const handleSubmit = (event) => {
    event.preventDefault()

    onSave({
      title,
      description,
      dueDate: dueDate || '',
      priority,
    })

    if (!editingTask) {
      setTitle('')
      setDescription('')
      setDueDate('')
      setPriority('Medium')
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label className="field-label">
        Title
        <input
          ref={titleInputRef}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a task title"
          aria-label="Task title"
          required
        />
      </label>

      <label className="field-label">
        Description
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add task notes or details"
          rows="4"
        />
      </label>

      <div className="field-row">
        <label className="field-label small">
          Due date
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>

        <label className="field-label small">
          Priority
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="primary-btn">
          {editingTask ? 'Save changes' : 'Add task'}
        </button>
        {editingTask && (
          <button type="button" className="ghost-btn" onClick={onCancel}>
            Cancel edit
          </button>
        )}
      </div>
    </form>
  )
}
