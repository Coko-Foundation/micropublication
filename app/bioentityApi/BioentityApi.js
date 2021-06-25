const axios = require('axios')
// const config = require('config')

const { ManuscriptVersion } = require('@pubsweet/models')

const baseUrl = 'https://bioentity.link/dmc/keyWordSet'
// const baseUrl = 'http://localhost:8080/keyWordSet'

const headers = {
  'content-type': 'application/vnd.api+json',
}

const createIndex = field => {
  // Strip html and remove punctuation
  const text = field
    .replace(/(<([^>]+)>)/gi, '')
    // .replace(/[;(),.]/g, ' ')
    .split(' ')

  const textNoPunctuation = text
    .map(word => word.replace(/[);.,]$/, ''))
    .replace(/\^(/, '')

  return Array.from(new Set(textNoPunctuation))
}

const makeKeywordSetsRequest = async (req, res) => {
  await axios({
    url: baseUrl,
    method: 'get',
    headers,
  })
    .then(response => res.send(response.data))
    .catch(error => {
      const { status, title: message } = error
      return res.status(status).send(message)
    })
}

const makeFetchEntitiesRequest = async (req, res) => {
  const { kws, versionId } = req.query

  const version = await ManuscriptVersion.query().findById(versionId)
  const { imageCaption, methods, patternDescription, reagents } = version

  const index = createIndex(
    `${imageCaption} ${methods} ${patternDescription} ${reagents}`,
  )
  console.log(index)
  const data = {
    kws,
    index,
  }

  await axios({
    url: `${baseUrl}/getKeyWordsFromIndex`,
    method: 'post',
    headers,
    data,
  })
    .then(response => {
      res.send(response.data)
    })
    .catch(error => {
      const { status, data: errorMessages } = error.response
      return res.status(status).send(errorMessages.errors)
    })
}

const BioentityApi = app => {
  /**
   * GET ENDPOINTS
   */
  app.get('/api/bioentity/kws', async (req, res) => {
    await makeKeywordSetsRequest(req, res)
  })

  app.get('/api/bioentity/entities', async (req, res) => {
    await makeFetchEntitiesRequest(req, res)
  })
}

module.exports = BioentityApi
