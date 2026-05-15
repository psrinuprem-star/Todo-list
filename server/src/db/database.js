import sqlite3 from 'sqlite3'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbPath = process.env.TODO_DB_PATH
  ? path.resolve(process.cwd(), process.env.TODO_DB_PATH)
  : path.join(__dirname, '../../data/todo.db')

let databaseInstance

function openDatabase() {
  if (databaseInstance) {
    return databaseInstance
  }

  databaseInstance = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
      console.error('Unable to open task database:', err)
      throw err
    }
  })

  return databaseInstance
}

export async function initializeDatabase() {
  await fs.mkdir(path.dirname(dbPath), { recursive: true })

  const database = openDatabase()
  return new Promise((resolve, reject) => {
    database.run(
      `CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        dueDate TEXT,
        priority TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        orderIndex INTEGER NOT NULL DEFAULT 0
      )`,
      (error) => {
        if (error) {
          reject(error)
        } else {
          database.run('DELETE FROM tasks WHERE id IS NULL', (cleanupError) => {
            if (cleanupError) {
              reject(cleanupError)
            } else {
              resolve()
            }
          })
        }
      },
    )
  })
}

export async function getDatabase() {
  if (!databaseInstance) {
    await initializeDatabase()
  }
  return openDatabase()
}
