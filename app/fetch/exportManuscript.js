import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/export`

const pdfUrl =
  'https://www.micropublication.org/convert?auth=arachnys-weaver&url='

const exportManuscriptToHTML = articleId => {
  window.location.assign(`${apiUrl}/${articleId}/html`)
}

const exportManuscriptToPrint = versionId => {
  window.open(`${apiUrl}/${versionId}/print`)
}

const exportManuscriptToPDF = versionId => {
  window.open(`${pdfUrl}${apiUrl}/${versionId}/print`)
}

/* eslint-disable import/prefer-default-export */
export {
  exportManuscriptToHTML,
  exportManuscriptToPDF,
  exportManuscriptToPrint,
}
