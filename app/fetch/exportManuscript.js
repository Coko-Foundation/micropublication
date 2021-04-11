import { serverUrl } from '@coko/client'

const apiUrl = `${serverUrl}/api/export`

const exportManuscriptToHTML = articleId => {
  window.location.assign(`${apiUrl}/${articleId}/html`)
}

const exportManuscriptToPrint = versionId => {
  window.open(`${apiUrl}/${versionId}/print`)
}

export { exportManuscriptToHTML, exportManuscriptToPrint }
