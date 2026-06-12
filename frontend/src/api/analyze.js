import client from './client'

export const submitAnalysis = async ({ startup_name, sector, stage, description }) => {
  const res = await client.post('/analyze', { startup_name, sector, stage, description })
  return res.data
}

export const getJobStatus = async (jobId) => {
  const res = await client.get(`/analyze/${jobId}/status`)
  return res.data
}

export const getJobResult = async (jobId) => {
  const res = await client.get(`/analyze/${jobId}/result`)
  return res.data
}

export const getHistory = async ({ page = 1, page_size = 10 } = {}) => {
  const res = await client.get('/history', { params: { page, page_size } })
  return res.data
}

export const deleteAnalysis = async (jobId) => {
  await client.delete(`/history/${jobId}`)
}