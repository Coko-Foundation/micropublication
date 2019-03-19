module.exports = {
  dbManager: {
    admin: true,
    email: 'admin@admin.com',
    password: 'testpassword',
    username: 'testusername',
  },
  'pubsweet-client': {
    baseUrl: 'http://localhost:3000',
  },
  'pubsweet-server': {
    db: {
      database: 'test',
      password: 'pass',
      port: 5499,
      user: 'test',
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
