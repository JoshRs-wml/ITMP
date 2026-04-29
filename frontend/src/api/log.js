import request from '../utils/request'

export function getActionLogs(module, targetId, params = {}) {
  return request.get('/logs', { params: { module, targetId, ...params } })
}
