import request from '../utils/request'

export function getRequirementList(params) {
  return request.get('/requirements', { params })
}

export function getRequirement(id) {
  return request.get(`/requirements/${id}`)
}

export function createRequirement(data) {
  return request.post('/requirements', data)
}

export function updateRequirement(id, data) {
  return request.put(`/requirements/${id}`, data)
}

export function updateRequirementStatus(id, status) {
  return request.put(`/requirements/${id}/status`, { status })
}

export function workflowRequirement(id, data) {
  return request.post(`/requirements/${id}/workflow`, data)
}

export function getRequirementHistories(id, params) {
  return request.get(`/requirements/${id}/histories`, { params })
}
