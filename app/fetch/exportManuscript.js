import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/export`

const exportManuscriptToHTML = articleId => {
  window.location.assign(`${apiUrl}/${articleId}/html`)
}

const exportManuscriptToPrint = versionId => {
  window.open(`${apiUrl}/${versionId}/print`)
}

const exportManuscriptEntities = articleId => {
  window.open(`${apiUrl}/${articleId}/entities`)
}

export {
  exportManuscriptToHTML,
  exportManuscriptToPrint,
  exportManuscriptEntities,
}
