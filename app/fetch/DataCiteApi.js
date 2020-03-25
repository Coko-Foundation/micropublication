import config from 'config'

const { baseUrl } = config['pubsweet-client']
const apiUrl = `${baseUrl}/api/datacite`

const getDoi = async doi => {
  const url = `${apiUrl}/fetch?doi=${doi}`
  return fetch(url)
}
const createDoi = async values => {
  const { doi, title, year, abstract, authors } = values
  const url = `${apiUrl}/new?doi=${doi}&title=${title}&year=${year}&abstract=${abstract}&authors=${authors}`
  return fetch(url)
}

export { getDoi, createDoi }
