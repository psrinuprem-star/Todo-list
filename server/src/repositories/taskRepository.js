import { getDatabase } from '../db/database.js'

function mapRow(row) {
  if (!row) {
    return null
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    dueDate: row.dueDate || '',
    priority: row.priority,
    completed: Boolean(row.completed),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    orderIndex: row.orderIndex,
  }
}

function run(database, sql, params = []) {
  return new Promise((resolve, reject) => {
    database.run(sql, params, function (err) {
      if (err) {
        return reject(err)
      }
      resolve(this)
    })
  })
}

function get(database, sql, params = []) {
  return new Promise((resolve, reject) => {
    database.get(sql, params, (err, row) => {
      if (err) {
        return reject(err)
      }
      resolve(row)
    })
  })
}

function all(database, sql, params = []) {
  return new Promise((resolve, reject) => {
    database.all(sql, params, (err, rows) => {
      if (err) {
        return reject(err)
      }
      resolve(rows)
    })
  })
}

export async function findAll(filters = {}) {
  const database = await getDatabase()
  let sql = 'SELECT * FROM tasks'
  const conditions = []
  const params = []

  if (filters.status === 'completed') {
    conditions.push('completed = 1')
  } else if (filters.status === 'pending') {
    conditions.push('completed = 0')
  }

  if (filters.search) {
    const term = `%${String(filters.search).trim().toLowerCase()}%`
    conditions.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ?)')
    params.push(term, term)
  }

  if (conditions.length) {
    sql += ` WHERE ${conditions.join(' AND ')}`
  }

  sql += ' ORDER BY orderIndex ASC, createdAt DESC'
  const rows = await all(database, sql, params)
  return rows.map(mapRow)
}

export async function findById(taskId) {
  const database = await getDatabase()
  const row = await get(database, 'SELECT * FROM tasks WHERE id = ? LIMIT 1', [taskId])
  return mapRow(row)
}

export async function getNextOrderIndex() {
  const database = await getDatabase()
  const row = await get(database, 'SELECT MAX(orderIndex) AS maxIndex FROM tasks')
  return Number(row?.maxIndex ?? -1) + 1
}

export async function create(task) {
  const database = await getDatabase()
  const sql = `INSERT INTO tasks (id, title, description, dueDate, priority, completed, createdAt, updatedAt, orderIndex)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  const params = [
    task.id,
    task.title,
    task.description,
    task.dueDate,
    task.priority,
    task.completed ? 1 : 0,
    task.createdAt,
    task.updatedAt,
    task.orderIndex,
  ]
  await run(database, sql, params)
  return findById(task.id)
}

export async function update(taskId, fields) {
  const database = await getDatabase()
  const sets = []
  const params = []

  if (fields.title !== undefined) {
    sets.push('title = ?')
    params.push(fields.title)
  }
  if (fields.description !== undefined) {
    sets.push('description = ?')
    params.push(fields.description)
  }
  if (fields.dueDate !== undefined) {
    sets.push('dueDate = ?')
    params.push(fields.dueDate)
  }
  if (fields.priority !== undefined) {
    sets.push('priority = ?')
    params.push(fields.priority)
  }
  if (fields.completed !== undefined) {
    sets.push('completed = ?')
    params.push(fields.completed ? 1 : 0)
  }
  if (fields.updatedAt !== undefined) {
    sets.push('updatedAt = ?')
    params.push(fields.updatedAt)
  }

  if (!sets.length) {
    return findById(taskId)
  }

  const sql = `UPDATE tasks SET ${sets.join(', ')} WHERE id = ?`
  params.push(taskId)
  await run(database, sql, params)
  return findById(taskId)
}

export async function deleteById(taskId) {
  const database = await getDatabase()
  await run(database, 'DELETE FROM tasks WHERE id = ?', [taskId])
}

export async function deleteCompleted() {
  const database = await getDatabase()
  const result = await run(database, 'DELETE FROM tasks WHERE completed = 1')
  return result.changes || 0
}

export async function reorder(ids) {
  const database = await getDatabase()
  await run(database, 'BEGIN TRANSACTION')

  try {
    for (let index = 0; index < ids.length; index += 1) {
      const taskId = ids[index]
      await run(database, 'UPDATE tasks SET orderIndex = ? WHERE id = ?', [index, taskId])
    }
    await run(database, 'COMMIT')
  } catch (error) {
    await run(database, 'ROLLBACK')
    throw error
  }

  return findAll({})
}
