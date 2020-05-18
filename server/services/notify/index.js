const clone = require('lodash/clone')

const email = require('./email')
const slack = require('./slack')

const validNotifications = ['email', 'slack']

const mapper = {
  articleAccepted: ['email'],
  articleRejected: ['email'],
  articleRevision: ['email'],
  articleProof: ['email'],
  articlePublish: ['email'],
  chat: ['email'],
  curationSubmitted: ['email'],
  currentlyWith: ['email'],
  dataTypeSelected: ['email'],
  fullSubmission: ['email'],
  identityVerification: ['email'],
  initialSubmission: ['email'],
  passwordUpdate: ['email'],
  reinviteReviewer: ['email'],
  remindReviewer: ['email'],
  requestResetPassword: ['email'],
  requestResetPasswordEmailNotFound: ['email'],
  reviewerInvitationResponse: ['email'],
  reviewerInvited: ['email'],
  reviewSubmitted: ['email'],
  revisionSubmitted: ['email'],
  scienceOfficerApprovalStatusChange: ['email'],
  uninviteReviewer: ['email'],
}

const runType = (type, context) => {
  if (!mapper[type] || !Array.isArray(mapper[type]))
    throw new Error(`Notification type ${type} not recognized`)

  mapper[type].forEach(notification => {
    if (!validNotifications.includes(notification))
      throw new Error(`${notification} is not a valid notification`)

    if (notification === 'email') email(type, context)
    if (notification === 'slack') slack(type, context)
  })
}

const notify = (notifyTypes, context) => {
  let types = clone(notifyTypes)

  if (!Array.isArray(notifyTypes)) {
    if (typeof notifyTypes === 'string') {
      types = [notifyTypes]
    } else {
      throw new Error('Invalid types format provided to notify')
    }
  }

  types.forEach(type => runType(type, context))
}

module.exports = notify
