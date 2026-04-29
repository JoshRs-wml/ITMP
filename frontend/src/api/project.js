import request from '../utils/request'

export function getProjectList(params) {
  return request({ url: '/projects', method: 'get', params })
}

export function getProjectDetail(id) {
  return request({ url: `/projects/${id}`, method: 'get' })
}

export function createProject(data) {
  return request({ url: '/projects', method: 'post', data })
}

export function updateProject(id, data) {
  return request({ url: `/projects/${id}`, method: 'put', data })
}

export function updateProjectStatus(id, status) {
  return request({ url: `/projects/${id}/status`, method: 'put', data: { status } })
}

export function getProjectMembers(id, params) {
  return request({ url: `/projects/${id}/members`, method: 'get', params })
}

export function addProjectMember(id, data) {
  return request({ url: `/projects/${id}/members`, method: 'post', data })
}
