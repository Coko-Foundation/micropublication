// const config = require('config')
const union = require('lodash/union')

const { Team } = require('pubsweet-server')

const Manuscript = require('../../manuscript/src/manuscript')
const Review = require('./review')
const notify = require('../../services/notify')

// TO DO -- a wrong config get gives me a code 1 with no relevant info
// const logger = config.get('pubsweet-server.logger')

// TO DO -- get these from team helpers (import vs require)
const newReviewStatus = {
  pending: true,
  submitted: false,
}

const reviewSubmittedStatus = {
  pending: false,
  submitted: true,
}

const isMember = (team, userId) => team.members.includes(userId)
// END TO DO

const inviteReviewer = async (_, args, context) => {
  const { articleId, reviewerId } = args

  const articleTeams = await Team.findByField('object.objectId', articleId)
  const invitedTeam = articleTeams.find(t => t.teamType === 'reviewersInvited')

  const newMembers = union(invitedTeam.members, [reviewerId])
  invitedTeam.members = union(invitedTeam.members, [reviewerId])

  // if (invitedTeam.members.includes(reviewerId)) {
  //   logger.info(`\
  //     Invite Reviewer:\
  //     Reviewer ${reviewerId} has already been invited on article ${articleId}\
  //   `)
  // } else {
  await context.connectors.Team.update(
    invitedTeam.id,
    { members: newMembers },
    context,
  )

  notify('reviewerInvited', {
    object: { id: articleId },
    reviewerId,
    userId: context.user,
  })
  // }

  return invitedTeam.id
}

const updateReview = async (_, vars, context) => {
  const { id: reviewId, input } = vars
  const { content, openAcknowledgement, recommendation, submit } = input

  const update = {
    content,
    events: {
      updatedAt: new Date(),
    },
    openAcknowledgement,
    recommendation,
  }

  if (submit) {
    update.events.submittedAt = new Date()
    update.status = reviewSubmittedStatus
  }

  const review = await Review.query().findById(reviewId)
  let manuscript = await Manuscript.query().findById(review.articleVersionId)

  // If manuscript doesn't have a version, give it one
  if (!manuscript.status.version) {
    manuscript.status.version = 1
    manuscript = await manuscript.save()
  }

  // Make sure the newly submitted review has the manuscript's latest version
  if (submit) {
    update.status.version = manuscript.status.version
  }

  await context.connectors.Review.update(reviewId, update, context)

  notify('reviewSubmitted', {
    reviewId,
    userId: context.user,
  })

  return reviewId
}

const userReviewsForArticle = async (_, vars, ctx) => {
  const { articleVersionId, reviewerId } = vars

  const reviews = await Review.query()
    .where('articleVersionId', articleVersionId)
    .andWhere('reviewerId', reviewerId)

  return reviews
}

const reviewsForArticle = async (_, vars, context) => {
  const { articleVersionId } = vars
  const reviews = await Review.findByField('articleVersionId', articleVersionId)

  const data = await reviews.map(async review => {
    const reviewer = await context.connectors.User.fetchOne(
      review.reviewerId,
      context,
    )

    return {
      reviewer,
      ...review,
    }
  })

  return Promise.all(data).then(res => res)
}

const resolvers = {
  DashboardArticles: {
    reviewer: async (manuscript, args, ctx) => {
      const { model: Manuscript } = require('../../manuscript/src') // eslint-disable-line global-require, no-shadow

      const teams = await Team.all()
      const userReviews = await Review.findByField('reviewerId', ctx.user)
      const articles = await Manuscript.query()

      const reviewer = []

      articles.forEach(article => {
        const articleTeams = teams.filter(
          a => a.object && a.object.objectId === article.id,
        )

        // Is user a reviewer of article
        const invitedReviewersTeam = articleTeams.find(
          t => t.teamType === 'reviewersInvited',
        )

        const acceptedReviewersTeam = articleTeams.find(
          t => t.teamType === 'reviewersAccepted',
        )

        const rejectedReviewersTeam = articleTeams.find(
          t => t.teamType === 'reviewersRejected',
        )

        if (isMember(invitedReviewersTeam, ctx.user)) {
          let status

          // Figure out status and attach to article
          const hasSubmittedReviewForArticle = userReviews.find(
            review =>
              review.articleVersionId === article.id && review.status.submitted,
          )

          if (hasSubmittedReviewForArticle) {
            status = 'submitted'
          } else if (isMember(acceptedReviewersTeam, ctx.user)) {
            status = 'accepted'
          } else if (isMember(rejectedReviewersTeam, ctx.user)) {
            status = 'rejected'
          } else {
            status = 'pendingDecision'
          }

          // If article is under revision, do not show it
          let showArticle = false
          const isUnderRevision = article.status.decision.revise
          if (!isUnderRevision) showArticle = true

          if (showArticle) {
            reviewer.push({ ...article, reviewerStatus: status })
          }
        }
      })
      return reviewer
    },
  },
  // TO DO -- deprecated
  HistoryEntry: {
    user(historyEntry, vars, ctx) {
      return ctx.connectors.User.fetchOne(historyEntry.user, ctx)
    },
  },
  Mutation: {
    async createReview(_, vars, ctx) {
      const { input } = vars

      // let manuscript = await Manuscript.query().findById(input.articleVersionId)
      // if (!manuscript.status.version) {
      //   manuscript.status.version = 1
      //   manuscript = await manuscript.save()
      // }
      // const manuscriptVersion = manuscript.status.version

      const review = new Review(input)

      review.events = {
        createdAt: new Date(),
      }
      review.status = newReviewStatus
      // review.status.version = manuscriptVersion

      return (await review.save()).id
    },
    inviteReviewer,
    updateReview,
  },
  Query: {
    reviewsForArticle,
    userReviewsForArticle,
  },
}

module.exports = resolvers
