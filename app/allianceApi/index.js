/* eslint-disable global-require */

module.exports = {
  server: () => app => require('./AllianceApi')(app),
}
