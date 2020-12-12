module.exports = {
  datacite: {
    username: 'DATACITE_USERNAME',
    password: 'DATACITE_PASSWORD',
    url: 'DATACITE_URL',
  },
  'pubsweet-client': {
    protocol: 'CLIENT_PROTOCOL',
    host: 'CLIENT_HOST',
    port: 'CLIENT_PORT',
  },
  'pubsweet-server': {
    db: {
      host: 'POSTGRES_HOST',
      port: 'POSTGRES_PORT',
      database: 'POSTGRES_DB',
      user: 'POSTGRES_USER',
      password: 'POSTGRES_PASSWORD',
    },
    secret: 'PUBSWEET_SECRET',
  },
}
