/* eslint-disable sort-keys */

const {
  chatThreadMessages,
  sendChatMessage,
} = require('./chatMessage/chatMessage.resolver')

const { manuscriptChatThreads } = require('./chatThread/chatThread.resolver')

const {
  curatorReview,
  curatorReviews,
  curator,
  curatorReviewManuscriptVersion,
  saveCuratorReview,
  submitCuratorReview,
} = require('./curatorReview/curatorReview.resolver')

const {
  createManuscript,
  deleteManuscript,
  handleInvitation,
  manuscript,
  updateManuscriptMetadata,
  manuscripts,
  setDataType,
} = require('./manuscript/manuscript.resolver')

const {
  changeAmountOfReviewers,
  changeReviewerAutomationStatus,
  manuscriptVersions,
  manuscriptVersionCuratorReviews,
  manuscriptVersionImage,
  reviewerPool,
  saveSubmissionForm,
  setSOApproval,
  submitDecision,
  submitManuscript,
  updateReviewerPool,
} = require('./manuscriptVersion/manuscriptVersion.resolver')

const {
  manuscriptVersionReviews,
  reinviteReviewer,
  // requestReviewerAttention,
  saveReview,
  submitReview,
  reviewer,
  reviews,
} = require('./review/review.resolver')

const {
  addExternalReviewer,
  getGlobalTeams,
  globalTeams,
  inviteReviewer,
  members,
  reviewerStatus,
  revokeInvitation,
  teams,
  teamsForObject,
  teamMemberUser,
  updateAssignedEditor,
  updateAssignedScienceOfficer,
  updateGlobalTeamMembership,
  updateManuscriptTeamMembership,
} = require('./team/team.resolver')

const {
  chatMessageUser,
  currentUser,
  displayName,
  login,
  resendVerificationEmail,
  resendVerificationEmailFromLogin,
  resetPassword,
  searchForReviewer,
  sendPasswordResetEmail,
  signUp,
  updatePassword,
  updatePersonalInformation,
  updateUsername,
  users,
  validatePasswordTokenExpiry,
  verifyEmail,
} = require('./user/user.resolver')

const resolvers = {
  Query: {
    curatorReview,
    curatorReviews,
    currentUser,
    getGlobalTeams,
    globalTeams,
    manuscript,
    manuscripts,
    reviews,
    searchForReviewer,
    teams,
    users,
    validatePasswordTokenExpiry,
  },
  Mutation: {
    addExternalReviewer,
    changeAmountOfReviewers,
    changeReviewerAutomationStatus,
    createManuscript,
    deleteManuscript,
    handleInvitation,
    inviteReviewer,
    login,
    updateManuscriptMetadata,
    reinviteReviewer,
    // requestReviewerAttention,
    resendVerificationEmail,
    resendVerificationEmailFromLogin,
    resetPassword,
    revokeInvitation,
    saveCuratorReview,
    saveReview,
    saveSubmissionForm,
    sendChatMessage,
    sendPasswordResetEmail,
    setDataType,
    setSOApproval,
    signUp,
    submitCuratorReview,
    submitDecision,
    submitManuscript,
    submitReview,
    updateAssignedEditor,
    updateAssignedScienceOfficer,
    updateGlobalTeamMembership,
    updateManuscriptTeamMembership,
    updateReviewerPool,
    updatePassword,
    updatePersonalInformation,
    updateUsername,
    verifyEmail,
  },
  ChatMessage: {
    user: chatMessageUser,
  },
  ChatThread: {
    messages: chatThreadMessages,
  },
  CuratorReview: {
    curator,
    manuscriptVersion: curatorReviewManuscriptVersion,
  },
  Manuscript: {
    chatThreads: manuscriptChatThreads,
    reviewerStatus,
    teams: teamsForObject,
    versions: manuscriptVersions,
  },
  ManuscriptVersion: {
    curatorReviews: manuscriptVersionCuratorReviews,
    image: manuscriptVersionImage,
    reviewerPool,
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
  User: {
    displayName,
  },
}

module.exports = resolvers
