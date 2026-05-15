import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import taskRoutes from './routes/taskRoutes.js'
import { initializeDatabase } from './db/database.js'

dotenv.config()
await initializeDatabase()

const app = express()
app.use(cors())
app.use(express.json())
app.use('/api/tasks', taskRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' })
})

export default app
