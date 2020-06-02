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

  if (result.data && result.data.length > 0) {
    const doi = result.data[0].id

    const newDoi = incrementDoi(doi)
    const createResult = await fetch(`${apiUrl}/new?doi=${newDoi}`)
    if (createResult.data && createResult.data.length > 0) {
      return newDoi
    }
  }

  throw Error('Empty result')
}

const incrementDoi = doi => {
  const doiSplit = doi.split('.')
  const doiNumber = parseInt(doiSplit[3], 10) + 1
  const paddedNumber = `${doiNumber}`.padStart(6, '0')

  return `${doiSplit[0]}.${doiSplit[1]}.${doiSplit[2]}.${paddedNumber}`
}

export { getDoi, createDoi }
