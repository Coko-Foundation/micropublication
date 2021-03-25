/* eslint-disable sort-keys */

const {
  chatThreadMessages,
  sendChatMessage,
} = require('./chatMessage/chatMessage.resolver')
const { manuscriptChatThreads } = require('./chatThread/chatThread.resolver')
const {
  curationAnnotations,
  deleteAnnotation,
  saveAnnotation,
} = require('./curationAnnotation/curationAnnotation.resolver')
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
  updateEntities,
  manuscripts,
  setDataType,
} = require('./manuscript/manuscript.resolver')
const {
  manuscriptVersions,
  manuscriptVersionCuratorReviews,
  manuscriptVersionImage,
  saveSubmissionForm,
  setSOApproval,
  submitDecision,
  submitManuscript,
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
  teams,
  teamsForObject,
  teamMemberUser,
  updateAssignedEditor,
  updateAssignedScienceOfficer,
  updateGlobalTeamMembership,
  updateManuscriptTeamMembership,
  updateReviewerPool,
} = require('./team/team.resolver')
const {
  chatMessageUser,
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
  validatePasswordTokenExpiry,
  verifyEmail,
} = require('./user/user.resolver')

const resolvers = {
  Query: {
    curationAnnotations,
    curatorReview,
    curatorReviews,
    currentUser,
    getGlobalTeams,
    globalTeams,
    manuscript,
    manuscripts,
    reviews,
    teams,
    users,
    validatePasswordTokenExpiry,
  },
  Mutation: {
    addExternalReviewer,
    createManuscript,
    deleteManuscript,
    deleteAnnotation,
    handleInvitation,
    inviteReviewer,
    login,
    updateManuscriptMetadata,
    reinviteReviewer,
    // requestReviewerAttention,
    resendVerificationEmail,
    resendVerificationEmailFromLogin,
    resetPassword,
    saveAnnotation,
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
    updateEntities,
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
