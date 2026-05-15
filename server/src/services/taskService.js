import { randomUUID } from 'crypto'
import * as taskRepository from '../repositories/taskRepository.js'

const ALLOWED_PRIORITIES = ['High', 'Medium', 'Low']

function validateTitle(title) {
  if (!title || !String(title).trim()) {
    const error = new Error('Task title is required')
    error.status = 400
    throw error
  }
}

function normalizeTaskPayload(payload) {
  const title = String(payload.title || '').trim()
  const description = String(payload.description || '').trim()
  const dueDate = payload.dueDate ? String(payload.dueDate).trim() : ''
  const priority = ALLOWED_PRIORITIES.includes(payload.priority) ? payload.priority : 'Medium'

  validateTitle(title)

  return {
    title,
    description,
    dueDate,
    priority,
  }
}

export async function getTasks(filters) {
  return taskRepository.findAll(filters)
}

export async function getTaskById(taskId) {
  return taskRepository.findById(taskId)
}

export async function createTask(payload) {
  const taskData = normalizeTaskPayload(payload)
  const now = new Date().toISOString()
  const task = {
    id: randomUUID(),
    ...taskData,
    completed: false,
    createdAt: now,
    updatedAt: now,
    orderIndex: await taskRepository.getNextOrderIndex(),
  }
  return taskRepository.create(task)
}

export async function updateTask(taskId, payload) {
  const task = await taskRepository.findById(taskId)
  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  const taskData = normalizeTaskPayload(payload)
  return taskRepository.update(taskId, {
    ...taskData,
    updatedAt: new Date().toISOString(),
  })
}

export async function toggleTaskCompletion(taskId) {
  const task = await taskRepository.findById(taskId)
  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  return taskRepository.update(taskId, {
    completed: !task.completed,
    updatedAt: new Date().toISOString(),
  })
}

export async function reorderTasks(ids) {
  if (!Array.isArray(ids) || ids.some((id) => !id)) {
    const error = new Error('Task ids must be an ordered array')
    error.status = 400
    throw error
  }

  return taskRepository.reorder(ids)
}

export async function deleteTask(taskId) {
  const task = await taskRepository.findById(taskId)
  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }
  await taskRepository.deleteById(taskId)
}

export async function clearCompletedTasks() {
  return taskRepository.deleteCompleted()
}
