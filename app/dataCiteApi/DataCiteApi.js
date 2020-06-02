const axios = require('axios')
const config = require('config')

const baseUrl =
  process.env.NODE_ENV === 'production'
    ? 'https://api.datacite.org/dois'
    : 'https://api.test.datacite.org/dois'

const username = config.get('datacite.username')
const password = config.get('datacite.password')

const auth = Buffer.from(`${username} : ${password}`).toString('base64')

const headers = {
  authorization: `Basic ${auth}`,
}

const makeFetchRequest = async (req, res) => {
  await axios({
    url: `${baseUrl}/${req.query.doi}`,
    method: 'get',
    headers,
  })
    .then(response => res.send(response.data))
    .catch(error => {
      console.log(error)
      return res.end()
    })
}

const makeNewRequest = async (req, res) => {
  const { doi } = res.query
  const baseDoi = doi.split('/')[1].replace('.', '-')
  const url = `https://www.micropublication.org/journals/biology/${baseDoi}`

  const data = {
    data: {
      type: 'dois',
      id: doi,
      attributes: {
        doi,
        event: 'register',
        publisher: 'microPublication Biology',
        types: { resourceTypeGeneral: 'DataPaper' },
        url,
      },
    },
  }

  await axios({
    url: baseUrl,
    method: 'post',
    headers,
    data,
  })
    .then(response => res.send(response))
    .catch(error => {
      console.log(error)
      return res.end()
    })
}

const makeFetchLastRequest = async (req, res) => {
  await axios({
    url: `${baseUrl}/?client-id=caltech.micropub&page[size]=1&sort=-created`,
    method: 'get',
    headers,
  })
    .then(response => res.send(response.data))
    .catch(error => {
      console.log(error.response.data)
      return res.end()
    })
}

const makePublishRequest = async (req, res) => {
  const { doi, authors, title, year, abstract } = req.query

  const creators = authors.map(author => {
    const { givenName, familyName } = author
    const creator = {
      givenName,
      familyName,
    }
    return creator
  })

  const data = {
    data: {
      attributes: {
        event: 'publish',
        titles: [{ title }],

        publicationYear: year,

        descriptions: [{ desription: abstract, descriptionType: 'Abstract' }],
        creators,
      },
    },
  }

  await axios({
    url: `${baseUrl}/${doi}`,
    method: 'put',
    headers,
    data,
  })
    .then(response => res.end())
    .catch(error => {
      console.log(error)
      res.end()
    })
}

const DataCiteApi = app => {
  /**
   * GET ENDPOINTS
   */
  app.get('/api/datacite/new', async (req, res) => {
    await makeNewRequest(req, res)
  })

  app.get('/api/datacite/fetch', async (req, res) => {
    await makeFetchRequest(req, res)
  })

  app.get('/api/datacite/fetchLast', async (req, res) => {
    await makeFetchLastRequest(req, res)
  })

  app.get('/aoi/datacite/publish', async (req, res) => {
    await makePublishRequest(req, res)
  })
}

module.exports = DataCiteApi
