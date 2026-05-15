const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`
  const response = await fetch(url, {
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json()
  if (!response.ok) {
    const error = new Error(data?.error || 'API request failed')
    error.status = response.status
    throw error
  }

  return data.data
}

export function getTasks({ status = 'all', search = '' } = {}) {
  const params = new URLSearchParams()
  if (status) {
    params.set('status', status)
  }
  if (search) {
    params.set('search', search)
  }
  const query = params.toString() ? `?${params.toString()}` : ''
  return request(`/api/tasks${query}`)
}

export function createTask(payload) {
  return request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateTask(taskId, payload) {
  return request(`/api/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function toggleTaskCompletion(taskId) {
  return request(`/api/tasks/${taskId}/toggle`, {
    method: 'PATCH',
  })
}

export function reorderTasks(ids) {
  return request('/api/tasks/reorder', {
    method: 'PATCH',
    body: JSON.stringify({ ids }),
  })
}

export function deleteTask(taskId) {
  return request(`/api/tasks/${taskId}`, {
    method: 'DELETE',
  })
}

export function clearCompletedTasks() {
  return request('/api/tasks/completed', {
    method: 'DELETE',
  })
}
