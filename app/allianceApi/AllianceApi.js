const axios = require('axios')

const baseUrl = 'https://www.alliancegenome.org/api/search_autocomplete'

const headers = {
  accept: 'application/json',
}

const makeSearchRequest = async (req, res) => {
  const { q, category } = req.query

  const params = { q, category }

  await axios({
    url: baseUrl,
    method: 'get',
    headers,
    params,
  })
    .then(response => {
      // console.log(response.data)
      res.send(response.data)
    })
    .catch(error => {
      console.log(error)
      // const { status, title: message } = error
      // return res.status(status).send(message)
    })
}

const AllianceApi = app => {
  /**
   * GET ENDPOINTS
   */
  app.get('/api/alliance/search', async (req, res) => {
    await makeSearchRequest(req, res)
  })
}

module.exports = AllianceApi
