import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/export`

const pdfUrl =
  'https://www.micropublication.org/convert?auth=arachnys-weaver&url='

const exportManuscriptToHTML = articleId => {
  window.location.assign(`${apiUrl}/${articleId}/html`)
}

const exportManuscriptToPrint = articleId => {
  window.open(`${apiUrl}/${articleId}/print`)
}

const exportManuscriptToPDF = articleId => {
  window.open(`${pdfUrl}${apiUrl}/${articleId}/print`)
}

/* eslint-disable import/prefer-default-export */
export {
  exportManuscriptToHTML,
  exportManuscriptToPDF,
  exportManuscriptToPrint,
}
