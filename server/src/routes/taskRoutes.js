import express from 'express'
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskCompletion,
  reorderTasks,
  deleteTask,
  clearCompletedTasks,
} from '../controllers/taskController.js'

const router = express.Router()

router.get('/', getTasks)
router.get('/:id', getTaskById)
router.post('/', createTask)
router.put('/:id', updateTask)
router.patch('/:id/toggle', toggleTaskCompletion)
router.patch('/reorder', reorderTasks)
router.delete('/:id', deleteTask)
router.delete('/completed', clearCompletedTasks)

export default router
