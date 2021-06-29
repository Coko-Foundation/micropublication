import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/alliance`

const searchAlliance = async (symbol, type) => {
  const url = `${apiUrl}/search?q=${symbol}&category=${type}`
  return fetch(url)
}

export default searchAlliance
