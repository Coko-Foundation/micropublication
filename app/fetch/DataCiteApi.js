import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/datacite`

const getDoi = doi => {
  const url = `${apiUrl}/fetch?doi=${doi}`
  return fetch(url)
}

const createDoi = async values => {
  // Retrieve the last DOI and increment
  const lastSubmission = await fetch(`${apiUrl}/fetchLast`)
  const result = await lastSubmission.json()

  let errorMessage = ''
  if (result.status === 200) {
    const doi = result.data[0].id
    const newDoi = incrementDoi(doi)

    const createResult = await fetch(`${apiUrl}/new?doi=${newDoi}`)
    if (createResult && createResult.status === 200) {
      return newDoi
    }
    errorMessage = createResult.data
  } else {
    errorMessage = result.data
  }

  throw Error(errorMessage)
}

const publishDoi = async manuscriptId => {
  const url = `${apiUrl}/publish?id=${manuscriptId}`
  const result = await fetch(url)
  if (result.status === 200) {
    return result
  }
  throw Error('Failed to update at DataCite')
}

const incrementDoi = doi => {
  const doiSplit = doi.split('.')
  const doiNumber = parseInt(doiSplit[3], 10) + 1
  const paddedNumber = `${doiNumber}`.padStart(6, '0')

  return `${doiSplit[0]}.${doiSplit[1]}.${doiSplit[2]}.${paddedNumber}`
}

export { getDoi, createDoi, publishDoi }
