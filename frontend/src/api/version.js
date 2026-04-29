import request from '../utils/request'

export function getVersionList(params) {
  return request({ url: '/versions', method: 'get', params })
}

export function getVersionDetail(id) {
  return request({ url: `/versions/${id}`, method: 'get' })
}

export function createVersion(data) {
  return request({ url: '/versions', method: 'post', data })
}

export function updateVersion(id, data) {
  return request({ url: `/versions/${id}`, method: 'put', data })
}

export function bindVersionRequirements(id, ids) {
  return request({ url: `/versions/${id}/bind-requirements`, method: 'post', data: { ids } })
}

export function bindVersionTasks(id, ids) {
  return request({ url: `/versions/${id}/bind-tasks`, method: 'post', data: { ids } })
}

export function releaseVersion(id) {
  return request({ url: `/versions/${id}/release`, method: 'post' })
}

export function getVersionReleaseLogs(id, params) {
  return request({ url: `/versions/${id}/release-log`, method: 'get', params })
}
