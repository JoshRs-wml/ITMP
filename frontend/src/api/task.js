import request from '../utils/request'

export function getTaskList(params) {
  return request.get('/tasks', { params })
}

export function getTask(id) {
  return request.get(`/tasks/${id}`)
}

export function createTask(data) {
  return request.post('/tasks', data)
}

export function updateTask(id, data) {
  return request.put(`/tasks/${id}`, data)
}

export function updateTaskStatus(id, status) {
  return request.put(`/tasks/${id}/status`, { status })
}

export function workflowTask(id, data) {
  return request.post(`/tasks/${id}/workflow`, data)
}

export function getTaskComments(id, params) {
  return request.get(`/tasks/${id}/comments`, { params })
}

export function addTaskComment(id, data) {
  return request.post(`/tasks/${id}/comments`, data)
}
