import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/bioentity`

const getKeywordSets = async () => {
  const url = `${apiUrl}/kws`
  return fetch(url)
}

const getEntities = async (versionId, keywordSet) => {
  const url = `${apiUrl}/entities?versionId=${versionId}&kws=${keywordSet}`
  return fetch(url)
}

export { getKeywordSets, getEntities }
