const { deferConfig } = require('config/defer')
const path = require('path')
const winston = require('winston')
const mailgun = require('nodemailer-mailgun-transport')

const components = require('./components')
const permissions = require('../server/services/auth/apiPermissions')
const emailService = require('../server/services/notify/emailMiddleware')

const mailTransport = mailgun({
  auth: {
    api_key: deferConfig(cfg => cfg.apiKey),
    domain: deferConfig(cfg => cfg.domain),
  },
})

const logger = new winston.Logger({
  transports: [
    new winston.transports.Console({
      colorize: true,
      // level: 'debug',
    }),
  ],
})

module.exports = {
  authsome: {
    mode: path.join(__dirname, 'authsome.js'),
    teams: {
      author: {
        name: 'Author',
      },
      editor: {
        name: 'Editor',
      },
      editors: {
        name: 'Editors Global',
      },
    },
  },
  detectionMethodCorrelations: {
    antibody: ['antibodyUsed'],
    existingTransgene: ['transgeneUsed'],
    genomeEditing: ['variation'],
    inSituHybridization: ['inSituDetails'],
    newTransgene: [
      'genotype',
      'constructionDetails',
      'dnaSequence',
      'utr',
      'reporter',
      'backboneVector',
      'fusionType',
      'constructComments',
      'transgeneName',
      'strain',
      'coinjected',
      'injectionConcentration',
      'integratedBy',
    ],
  },
  mailer: {
    from: 'microPublication Biology <noreply@micropublication.org>',
    path: `${__dirname}/mailer`,
    transport: {
      mailTransport,
    },
  },
  emailMiddleware: {
    service: emailService,
  },
  permissions,
  publicKeys: [
    'pubsweet-client',
    // 'authsome',
    // 'pubsweet',
    // 'validations',
    'detectionMethodCorrelations',
  ],
  pubsweet: { components },
  'pubsweet-client': {
    API_ENDPOINT: '/api',
  },
  'pubsweet-server': {
    baseUrl: deferConfig(cfg => {
      const { protocol, host, port } = cfg['pubsweet-server']
      return `${protocol}://${host}${port ? `:${port}` : ''}`
    }),
    cron: {
      path: path.join(__dirname, '..', 'server', 'services', 'cron'),
    },
    enableExperimentalGraphql: true,
    logger,
    pool: { min: 0, max: 10, idleTimeoutMillis: 1000 },
    tokenExpiresIn: '360 days',
    uploads: 'uploads',
  },
  schema: {},
  validations: path.join(__dirname, 'validations'),
}
