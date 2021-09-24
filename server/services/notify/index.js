const clone = require('lodash/clone')

const email = require('./email')
const slack = require('./slack')

const validNotifications = ['email', 'slack']

const mapper = {
  articleAccepted: ['email', 'slack'],
  articleDeclined: ['email'],
  articleRejected: ['email', 'slack'],
  articleRevision: ['email', 'slack'],
  articleProof: ['email', 'slack'],
  articlePublish: ['email', 'slack'],
  chat: ['email', 'slack'],
  curationSubmitted: ['email', 'slack'],
  currentlyWith: ['email', 'slack'],
  dataTypeSelected: ['email', 'slack'],
  fullSubmission: ['email', 'slack'],
  identityVerification: ['email'],
  initialSubmission: ['email', 'slack'],
  passwordUpdate: ['email'],
  reinviteReviewer: ['email', 'slack'],
  remindReviewer: ['email', 'slack'],
  requestResetPassword: ['email'],
  requestResetPasswordEmailNotFound: ['email'],
  reviewerInvitationResponse: ['email', 'slack'],
  reviewerInvited: ['email', 'slack'],
  reviewerUninvited: ['email'],
  reviewSubmitted: ['email', 'slack'],
  revisionSubmitted: ['email', 'slack'],
  scienceOfficerApprovalStatusChange: ['email', 'slack'],
  uninviteReviewer: ['email', 'slack'],
  editorReport: ['email'],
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
