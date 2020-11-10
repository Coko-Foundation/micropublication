module.exports = {
  datacite: {
    url: 'https://api.test.datacite.org/dois',
  },
  dbManager: {
    admin: true,
    email: 'admin@admin.com',
    password: 'testpassword',
    username: 'testusername',
  },
  'pubsweet-server': {
    db: {
      database: 'test',
      user: 'test',
      password: 'pass',
      port: 5481,
    },
    host: 'http://localhost',
    pool: {
      idleTimeoutMillis: 1000,
      max: 1,
      min: 0,
    },
    port: 3000,
    secret: 'somesecret',
  },
}
