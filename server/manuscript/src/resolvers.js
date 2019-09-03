const { Team, User } = require('pubsweet-server')
const clone = require('lodash/clone')
const get = require('lodash/get')
const isEqual = require('lodash/isEqual')
const merge = require('lodash/merge')
const set = require('lodash/set')
const union = require('lodash/union')

const Manuscript = require('./manuscript')
const Review = require('../../review/src/review')
const notify = require('../../services/notify')

const cleanReviewStatus = {
  accepted: false,
  invited: false,
  submitted: false,
}

const cleanScienceOfficerStatus = {
  approved: null,
  pending: false,
}

const isMember = (team, userId) => team && team.members.includes(userId)

const isUserInGlobalTeams = (globalTeams, user) =>
  user.admin || globalTeams.some(team => isMember(team, user.id))

const runRevisionActions = async manuscriptId => {
  const manuscript = await Manuscript.query().findById(manuscriptId)
  const status = clone(manuscript.status)
  status.scienceOfficer = cleanScienceOfficerStatus
  await manuscript.$query().patch({ status })
}

const manuscriptMetadataUpdate = async (_, { data, manuscriptId }, ctx) => {
  const { doi } = data
  await ctx.connectors.Manuscript.update(manuscriptId, { doi }, ctx)
  return manuscriptId
}

const resolvers = {
  // TO DO -- deprecated
  HistoryEntry: {
    user(historyEntry, vars, ctx) {
      return ctx.connectors.User.fetchOne(historyEntry.user, ctx)
    },
  },
  Mutation: {
    async deleteManuscript(_, { id }) {
      await Manuscript.query().deleteById(id)
      return id
    },
    async handleInvitation(_, { action, articleId, currentUserId }, context) {
      if (action !== 'accept' && action !== 'reject')
        throw new Error(
          `Invalid action provided to handleInvitation:
           Must be either "accept" or "reject"`,
        )

      let team

      if (action === 'accept') {
        let acceptTeams
        try {
          acceptTeams = await Team.findByField('teamType', 'reviewersAccepted')
        } catch (e) {
          acceptTeams = []
        }

        team = acceptTeams.find(
          t => t.object && t.object.objectId === articleId,
        )
      } else if (action === 'reject') {
        let rejectTeams
        try {
          rejectTeams = await Team.findByField('teamType', 'reviewersRejected')
        } catch (e) {
          rejectTeams = []
        }

        team = rejectTeams.find(
          t => t.object && t.object.objectId === articleId,
        )
      }

      if (!team) throw new Error('No team was found')

      const newMembers = union(team.members, [currentUserId])
      team.members = newMembers

      await context.connectors.Team.update(
        team.id,
        { members: newMembers },
        context,
      )

      notify('reviewerInvitationResponse', {
        action,
        object: { id: articleId },
        userId: context.user,
      })

      return team.id
    },
    manuscriptMetadataUpdate,
    async updateManuscript(_, { data }, ctx) {
      const manuscript = await ctx.connectors.Manuscript.fetchOne(data.id, ctx)
      const update = merge({}, manuscript, data)

      if (
        // first submission
        (get(manuscript, 'status.submission.full') === false &&
          get(update, 'status.submission.full') === true) ||
        // subsequent revisions
        (get(manuscript, 'status.decision.revise') === true &&
          get(update, 'status.decision.revise') === false &&
          get(update, 'status.decision.accepted') === false &&
          get(update, 'status.decision.rejected') === false)
      ) {
        set(update, 'status.version', get(manuscript, 'status.version') + 1)
      }

      const updated = await ctx.connectors.Manuscript.update(
        data.id,
        update,
        ctx,
      )

      if (
        get(manuscript, 'status.submission.initial') === false &&
        get(update, 'status.submission.initial') === true
      ) {
        notify('initialSubmission', { object: update, userId: ctx.user })
      }

      if (
        get(manuscript, 'dataType') === null &&
        get(update, 'dataType') !== null
      ) {
        notify('dataTypeSelected', { object: update, userId: ctx.user })
      }

      if (
        get(manuscript, 'status.submission.full') === false &&
        get(update, 'status.submission.full') === true
      ) {
        notify('fullSubmission', { object: update, userId: ctx.user })
      }

      if (get(manuscript, 'currentlyWith') !== get(update, 'currentlyWith')) {
        notify('currentlyWith', { object: update, userId: ctx.user })
      }

      if (
        get(manuscript, 'status.scienceOfficer.approved') !==
        get(update, 'status.scienceOfficer.approved')
      ) {
        notify('scienceOfficerApprovalStatusChange', {
          object: update,
          userId: ctx.user,
        })
      }

      if (
        get(manuscript, 'status.decision.revise') === true &&
        get(update, 'status.decision.revise') === false
      ) {
        notify('revisionSubmitted', { object: update, userId: ctx.user })
      }

      if (
        !isEqual(
          get(manuscript, 'status.decision'),
          get(update, 'status.decision'),
        )
      ) {
        const notifyContext = { object: update, userId: ctx.user }
        if (update.status.decision.accepted) {
          notify('articleAccepted', notifyContext)
        } else if (update.status.decision.rejected) {
          notify('articleRejected', notifyContext)
        } else if (update.status.decision.revise) {
          runRevisionActions(data.id)
          notify('articleRevision', notifyContext)
        } else {
          /*
            Decision status went from defined to not defined.
            An under revision manuscript has been resubmitted.
            Reset the decision text as well.
          */

          await Manuscript.query()
            .patch({ decisionLetter: null })
            .where({ id: data.id })
        }
      }

      return updated
    },
  },
  Query: {
    async dashboardArticles(_, __, context) {
      const { connectors, user: userId } = context

      const articles = await Manuscript.query().orderBy('updated', 'desc')
      const currentUser = await User.find(userId)
      const reviews = await Review.all()
      const teams = await Team.all()

      const globalTeams = teams.filter(t => t.global)
      const isGlobal = isUserInGlobalTeams(globalTeams, currentUser)

      const data = {
        author: [],
        editor: [],
        isGlobal,
      }

      articles.forEach(article => {
        const articleCopy = clone(article)

        const articleTeams = teams.filter(
          t => t.object && t.object.objectId === article.id,
        )

        /* Create reviewer status */
        const invitedTeam = articleTeams.find(
          t => t.teamType === 'reviewersInvited',
        )

        const acceptedTeam = articleTeams.find(
          t => t.teamType === 'reviewersAccepted',
        )

        const submittedReview = reviews.find(
          r => r.articleVersionId === article.id && r.status.submitted,
        )

        const reviewerStatus = clone(cleanReviewStatus)

        if (invitedTeam && invitedTeam.members.length > 0)
          reviewerStatus.invited = true

        if (acceptedTeam && acceptedTeam.members.length > 0)
          reviewerStatus.accepted = true

        if (submittedReview) reviewerStatus.submitted = true
        /* End create reviewer status */

        articleCopy.status = {
          ...articleCopy.status,
          reviewers: reviewerStatus,
        }

        // User is author of article
        const authorTeam = articleTeams.find(t => t.teamType === 'author')

        if (isMember(authorTeam, userId)) {
          data.author.push({ ...articleCopy })
        }

        // User is an editor or science officer and not the author
        if (!isMember(authorTeam, userId)) {
          if (isGlobal && article.status && article.status.submission.initial) {
            const editorTeam = articleTeams.find(t => t.teamType === 'editor')
            const assignedEditorId = editorTeam.members[0]

            let assignedEditor
            if (assignedEditorId) {
              assignedEditor = connectors.User.fetchOne(
                assignedEditorId,
                context,
              )
            }

            data.editor.push({ ...articleCopy, assignedEditor })
          }
        }
      })

      return data
    },
    async globalTeams() {
      let teams
      try {
        teams = await Team.findByField('global', true)
      } catch (e) {
        teams = []
      }
      return teams
    },
    async manuscript(_, { id }) {
      return Manuscript.find(id)
    },
    async manuscripts(_, vars, ctx) {
      return ctx.connectors.Manuscript.fetchAll(ctx)
    },
  },
}

module.exports = resolvers
