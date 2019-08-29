/* eslint-disable sort-keys */

const addExternalReviewer = require('./addExternalReviewer/addExternalReviewer.resolver')
const teamsForArticle = require('./teamsForArticle/teamsForArticle.resolver')
const {
  ExternalTeam,
  getExternalTeamsForManuscript,
  inviteExternalReviewer,
  normalizeTeamMembership,
} = require('./externalTeam/externalTeam.resolver')
const {
  createManuscript,
  saveSubmissionForm,
  sendChat,
} = require('./manuscript/manuscript.resolver')
const { requestReviewerAttention } = require('./review/review.resolver')
const { cleanUpGlobalTeamMembership } = require('./team/team.resolver')

const resolvers = {
  Query: {
    getExternalTeamsForManuscript,
    teamsForArticle,
  },
  Mutation: {
    addExternalReviewer,
    cleanUpGlobalTeamMembership,
    createManuscript,
    inviteExternalReviewer,
    normalizeTeamMembership,
    requestReviewerAttention,
    saveSubmissionForm,
    sendChat,
  },
  ExternalTeam,
}

module.exports = resolvers
