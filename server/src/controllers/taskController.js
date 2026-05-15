import * as taskService from '../services/taskService.js'

export async function getTasks(req, res, next) {
  try {
    const filter = req.query.status || 'all'
    const search = req.query.search || ''
    const tasks = await taskService.getTasks({ status: filter, search })
    res.json({ data: tasks })
  } catch (error) {
    next(error)
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.params.id)
    if (!task) {
      return res.status(404).json({ error: 'Task not found' })
    }
    res.json({ data: task })
  } catch (error) {
    next(error)
  }
}

export async function createTask(req, res, next) {
  try {
    const createdTask = await taskService.createTask(req.body)
    res.status(201).json({ data: createdTask })
  } catch (error) {
    next(error)
  }
}

export async function updateTask(req, res, next) {
  try {
    const updatedTask = await taskService.updateTask(req.params.id, req.body)
    res.json({ data: updatedTask })
  } catch (error) {
    next(error)
  }
}

export async function toggleTaskCompletion(req, res, next) {
  try {
    const task = await taskService.toggleTaskCompletion(req.params.id)
    res.json({ data: task })
  } catch (error) {
    next(error)
  }
}

export async function reorderTasks(req, res, next) {
  try {
    const { ids } = req.body
    const tasks = await taskService.reorderTasks(ids)
    res.json({ data: tasks })
  } catch (error) {
    next(error)
  }
}

export async function deleteTask(req, res, next) {
  try {
    await taskService.deleteTask(req.params.id)
    res.status(204).end()
  } catch (error) {
    next(error)
  }
}

export async function clearCompletedTasks(req, res, next) {
  try {
    const deletedCount = await taskService.clearCompletedTasks()
    res.json({ data: { deletedCount } })
  } catch (error) {
    next(error)
  }
}
