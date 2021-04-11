// order of models matters

module.exports = [
  // dependencies
  '@pubsweet/model-team',
  '@pubsweet/model-user',
  '@pubsweet/component-send-email',

  // graphql api
  './server/api/graphql',

  // models
  './server/models/chatMessage',
  './server/models/chatThread',
  './server/models/curatorReview',
  './server/models/identity',
  './server/models/manuscript',
  './server/models/manuscriptVersion',
  './server/models/review',
  './server/models/teamMember',
  './server/models/team',
  './server/models/user',

  // rest apis
  './server/api/rest/wbApi',
  './server/api/rest/pubMedApi',
  './server/api/rest/dataCiteApi',
  './server/api/rest/export',
]
