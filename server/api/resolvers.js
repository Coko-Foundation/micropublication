/* eslint-disable sort-keys */

const {
  createManuscript,
  deleteManuscript,
  handleInvitation,
  manuscript,
  manuscriptMetadataUpdate,
  manuscripts,
  sendChat,
  setDataType,
} = require('./manuscript/manuscript.resolver')
const {
  manuscriptVersions,
  saveSubmissionForm,
  setSOApproval,
  submitDecision,
  submitManuscript,
} = require('./manuscriptVersion/manuscriptVersion.resolver')
const {
  manuscriptVersionReviews,
  reinviteReviewer,
  // requestReviewerAttention,
  submitReview,
  reviewer,
  reviews,
} = require('./review/review.resolver')
const {
  addExternalReviewer,
  cleanUpGlobalTeamMembership,
  globalTeams,
  inviteReviewer,
  members,
  reviewerStatus,
  teams,
  teamsForObject,
  teamMemberUser,
  updateAssignedEditor,
  updateAssignedScienceOfficer,
  updateReviewerPool,
} = require('./team/team.resolver')
const {
  currentUser,
  login,
  resendVerificationEmail,
  resendVerificationEmailFromLogin,
  resetPassword,
  sendPasswordResetEmail,
  signUp,
  updatePassword,
  updatePersonalInformation,
  updateUsername,
  users,
  verifyEmail,
} = require('./user/user.resolver')

const resolvers = {
  Query: {
    currentUser,
    globalTeams,
    manuscript,
    manuscripts,
    reviews,
    teams,
    users,
  },
  Mutation: {
    addExternalReviewer,
    cleanUpGlobalTeamMembership,
    createManuscript,
    deleteManuscript,
    handleInvitation,
    inviteReviewer,
    login,
    manuscriptMetadataUpdate,
    reinviteReviewer,
    // requestReviewerAttention,
    resendVerificationEmail,
    resendVerificationEmailFromLogin,
    resetPassword,
    saveSubmissionForm,
    sendChat,
    sendPasswordResetEmail,
    setDataType,
    setSOApproval,
    signUp,
    submitDecision,
    submitManuscript,
    submitReview,
    updateAssignedEditor,
    updateAssignedScienceOfficer,
    updateReviewerPool,
    updatePassword,
    updatePersonalInformation,
    updateUsername,
    verifyEmail,
  },
  HistoryEntry: {
    user(historyEntry, vars, ctx) {
      return ctx.connectors.User.fetchOne(historyEntry.user, ctx)
    },
  },
  Manuscript: {
    reviewerStatus,
    teams: teamsForObject,
    versions: manuscriptVersions,
  },
  ManuscriptVersion: {
    reviews: manuscriptVersionReviews,
    teams: teamsForObject,
  },
  Review: {
    reviewer,
  },
  Team: {
    members,
  },
  TeamMember: {
    user: teamMemberUser,
  },
}

module.exports = resolvers
