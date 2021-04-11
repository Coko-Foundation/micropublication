const { commitizen } = require('@coko/lint')

commitizen.scopes = [
  'dashboard',
  'submission form',
  'editor panel',
  'reviewer panel',
  'assign reviewers',
  'preview',
  'team manager',
  'user profile',
  'api',
  'models',
  'notifications',
  'client',
  'ui',
  'server',
  'config',
  '*',
]

module.exports = commitizen
