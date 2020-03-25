const request = require('request')
const config = require('config')

const baseUrl = 'https://api.datacite.org/dois'

const username = config.get('datacite.username')
const password = config.get('datacite.password')

const auth = Buffer.from(`${username} : ${password}`).toString('base64')

const makeFetchRequest = (req, res) => {
  request(
    {
      url: `${baseUrl}/${req.query.doi}`,
      headers: {
        Authorization: `Basic ${auth}`,
      },
    },
    (error, response, body) => {
      // eslint-disable-next-line no-console
      if (error) return console.error(error)
      return res.send(JSON.parse(body))
    },
  )
}

const makeNewRequest = (req, res) => {
  const { doi, title, year, abstract, authors } = res.query
  const baseDoi = doi.split('/')[1]
  const url = `https://www.micropublication.org/journals/biology/${baseDoi}`
  const creators = authors.map(author => {
    const { givenName, familyName } = author
    const creator = {
      givenName,
      familyName,
    }
    return creator
  })

  const payload = {
    data: {
      type: 'dois',
      id: doi,
      attributes: {
        doi,
        event: 'publish',
        titles: [{ title }],
        publisher: 'microPublication Biology',
        publicationYear: year,
        types: { resourceTypeGeneral: 'DataPaper' },
        url,
        descriptions: [{ desription: abstract, descriptionType: 'Abstract' }],
        creators,
      },
    },
  }
  request(
    {
      url: baseUrl,
      headers: {
        Authorization: `Basic ${auth}`,
      },
      body: payload,
    },
    (error, response, body) => {
      // eslint-disable-next-line no-console
      if (error) return console.error(error)
      return res.send(body)
    },
  )
}

const DataCiteApi = app => {
  /**
   * GET ENDPOINTS
   */
  app.get('/api/datacite/new', (req, res) => {
    makeNewRequest(req, res)
  })

  app.get('/api/datacite/fetch', (req, res) => {
    makeFetchRequest(req, res)
  })
}

module.exports = DataCiteApi
