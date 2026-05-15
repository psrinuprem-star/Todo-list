import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './App.css'
import Header from './components/Header.jsx'
import TaskForm from './components/TaskForm.jsx'
import TaskCard from './components/TaskCard.jsx'
import FilterBar from './components/FilterBar.jsx'
import EmptyState from './components/EmptyState.jsx'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
]

const STORAGE_KEYS = {
  tasks: 'todo_tasks_v2',
  theme: 'todo_theme',
}

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.tasks)
      return saved ? JSON.parse(saved) : []
    } catch (error) {
      return []
    }
  })
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [editTask, setEditTask] = useState(null)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.theme) || 'light'
  })
  const [loading, setLoading] = useState(true)
  const titleInputRef = useRef(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 320)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (editTask) {
      titleInputRef.current?.focus()
    }
  }, [editTask])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        titleInputRef.current?.focus()
        toast.info('Shortcut: Start a new task', { theme: theme === 'dark' ? 'dark' : 'light' })
      }

      if (event.key === 'Escape' && editTask) {
        setEditTask(null)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editTask, theme])

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  )

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return tasks.filter((task) => {
      const queryMatches =
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)

      const statusMatches =
        filter === 'all' ||
        (filter === 'completed' && task.completed) ||
        (filter === 'pending' && !task.completed)

      return queryMatches && statusMatches
    })
  }, [filter, searchTerm, tasks])

  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0

  const handleSaveTask = (payload) => {
    const title = payload.title.trim()

    if (!title) {
      toast.warning('Task title is required', { theme: theme === 'dark' ? 'dark' : 'light' })
      return
    }

    if (editTask) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === editTask.id
            ? {
                ...task,
                title,
                description: payload.description.trim(),
                dueDate: payload.dueDate,
                priority: payload.priority,
                updatedAt: new Date().toISOString(),
              }
            : task,
        ),
      )
      toast.success('Task updated', { theme: theme === 'dark' ? 'dark' : 'light' })
      setEditTask(null)
      return
    }

    const newTask = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      description: payload.description.trim(),
      dueDate: payload.dueDate,
      priority: payload.priority,
      completed: false,
      createdAt: new Date().toISOString(),
    }

    setTasks((currentTasks) => [newTask, ...currentTasks])
    toast.success('Task added', { theme: theme === 'dark' ? 'dark' : 'light' })
  }

  const handleEditTask = (task) => {
    setEditTask(task)
    titleInputRef.current?.focus()
  }

  const handleToggleComplete = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }

  const handleDeleteTask = (taskId) => {
    const task = tasks.find((item) => item.id === taskId)
    if (!task) {
      return
    }

    const confirmed = window.confirm(`Delete task “${task.title}”?`)
    if (!confirmed) {
      return
    }

    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
    toast.info('Task deleted', { theme: theme === 'dark' ? 'dark' : 'light' })
  }

  const handleClearCompleted = () => {
    const completedCount = tasks.filter((task) => task.completed).length
    if (!completedCount) {
      toast.info('No completed tasks to clear', { theme: theme === 'dark' ? 'dark' : 'light' })
      return
    }
    setTasks((currentTasks) => currentTasks.filter((task) => !task.completed))
    toast.success('Completed tasks cleared', { theme: theme === 'dark' ? 'dark' : 'light' })
  }

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) {
      return
    }

    setTasks((currentTasks) => {
      const oldIndex = currentTasks.findIndex((item) => item.id === active.id)
      const newIndex = currentTasks.findIndex((item) => item.id === over.id)
      return arrayMove(currentTasks, oldIndex, newIndex)
    })
  }

  const taskTotal = tasks.length
  const pendingCount = taskTotal - completedTasks

  return (
    <div className="app-shell">
      <div className="page-shell">
        <Header
          theme={theme}
          onThemeToggle={handleThemeToggle}
          progress={progress}
          completedCount={completedTasks}
          totalCount={taskTotal}
          pendingCount={pendingCount}
        />

        <div className="content-grid">
          <section className="panel panel-form">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Task writer</p>
                <h2>{editTask ? 'Update task' : 'Create new todo'}</h2>
              </div>
              <span className="shortcut-pill">Ctrl + N</span>
            </div>
            <TaskForm
              onSave={handleSaveTask}
              editingTask={editTask}
              onCancel={() => setEditTask(null)}
              titleInputRef={titleInputRef}
            />
          </section>

          <section className="panel panel-board">
            <div className="panel-header space-between">
              <div>
                <p className="eyebrow">Task workspace</p>
                <h2>Organize every priority</h2>
              </div>
              <div className="task-summary">
                <span>{pendingCount} pending</span>
                <span>{completedTasks} done</span>
              </div>
            </div>

            <FilterBar
              filters={FILTERS}
              activeFilter={filter}
              setFilter={setFilter}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onClearCompleted={handleClearCompleted}
            />

            {loading ? (
              <div className="loading-shell" aria-live="polite">
                <div className="loading-card shimmer" />
                <div className="loading-card shimmer" />
                <div className="loading-card shimmer" />
              </div>
            ) : filteredTasks.length ? (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={filteredTasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
                  <div className="task-list">
                    {filteredTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={handleToggleComplete}
                        onEdit={() => handleEditTask(task)}
                        onDelete={() => handleDeleteTask(task.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            ) : (
              <EmptyState
                searchTerm={searchTerm}
                activeFilter={filter}
                onResetSearch={() => setSearchTerm('')}
              />
            )}
          </section>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={2200}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  )
}

export default App
