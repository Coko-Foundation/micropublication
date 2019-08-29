const notify = require('../../services/notify')

const requestReviewerAttention = async (_, { input }, ctx) => {
  const { manuscriptId, reviewerId } = input

  notify('requestReviewerAttention', {
    manuscriptId,
    reviewerId,
    userId: ctx.user,
  })

  return true
}

module.exports = {
  requestReviewerAttention,
}
