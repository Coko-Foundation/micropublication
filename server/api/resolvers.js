/* eslint-disable sort-keys */

const addExternalReviewer = require('./addExternalReviewer/addExternalReviewer.resolver')
const teamsForArticle = require('./teamsForArticle/teamsForArticle.resolver')
const {
  createManuscript,
  saveSubmissionForm,
  sendChat,
} = require('./manuscript/manuscript.resolver')
const { requestReviewerAttention } = require('./review/review.resolver')
const {
  cleanUpGlobalTeamMembership,
  members,
  teams,
  teamMemberUser,
  updateAssignedEditor,
  updateAssignedScienceOfficer,
  updateReviewerPool,
} = require('./team/team.resolver')
const {
  currentUser,
  login,
  resetPassword,
  sendPasswordResetEmail,
  signUp,
  updatePassword,
  updatePersonalInformation,
  updateUsername,
  users,
} = require('./user/user.resolver')

const resolvers = {
  Query: {
    currentUser,
    teams,
    teamsForArticle,
    users,
  },
  Mutation: {
    addExternalReviewer,
    cleanUpGlobalTeamMembership,
    createManuscript,
    login,
    requestReviewerAttention,
    resetPassword,
    saveSubmissionForm,
    sendChat,
    sendPasswordResetEmail,
    signUp,
    updateAssignedEditor,
    updateAssignedScienceOfficer,
    updateReviewerPool,
    updatePassword,
    updatePersonalInformation,
    updateUsername,
  },
  Team: {
    members,
  },
  TeamMember: {
    user: teamMemberUser,
  },
}

module.exports = resolvers
