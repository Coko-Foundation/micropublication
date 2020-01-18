const { raw, transaction } = require('objection')
const clone = require('lodash/clone')
const reverse = require('lodash/reverse')
const sortBy = require('lodash/sortBy')

const {
  Manuscript,
  ManuscriptVersion,
  Review,
  Team,
  TeamMember,
} = require('@pubsweet/models')
const logger = require('@pubsweet/logger')

const { REVIEWER_STATUSES } = require('../constants')
const { notify } = require('../../services')

const baseMessage = 'Manuscript resolver:'

// const cleanScienceOfficerStatus = {
//   approved: null,
//   pending: false,
// }

// const runRevisionActions = async manuscriptId => {
//   const manuscript = await Manuscript.query().findById(manuscriptId)
//   const status = clone(manuscript.status)
//   status.scienceOfficer = cleanScienceOfficerStatus
//   await manuscript.$query().patch({ status })
// }

const createManuscript = async (_, variables, ctx) => {
  const { user: userId } = ctx

  try {
    let manuscript

    await transaction(Manuscript.knex(), async trx => {
      manuscript = await Manuscript.query(trx).insert({})

      const version = await ManuscriptVersion.query(trx).insert({
        active: true,
        manuscriptId: manuscript.id,
      })

      // TO DO -- change objectType to manuscript
      const teamData = [
        // Teams on the manuscript
        {
          name: `editor-${manuscript.id}`,
          objectId: manuscript.id,
          objectType: 'article',
          role: 'editor',
        },
        {
          name: `science-officer-${manuscript.id}`,
          objectId: manuscript.id,
          objectType: 'article',
          role: 'scienceOfficer',
        },
        // Teams on the version
        {
          name: `author-${version.id}`,
          objectId: version.id,
          objectType: 'manuscriptVersion',
          role: 'author',
        },
        {
          name: `reviewer-${version.id}`,
          objectId: version.id,
          objectType: 'manuscriptVersion',
          role: 'reviewer',
        },
      ]

      const teams = await Team.query(trx).insert(teamData)
      const authorTeam = teams.find(t => t.role === 'author')

      await TeamMember.query(trx).insert({
        teamId: authorTeam.id,
        userId,
      })
    })

    return manuscript.id
  } catch (e) {
    logger.error(`${baseMessage} Create new manuscript failed! Rolling back...`)
    throw new Error(e)
  }
}

const deleteManuscript = async (_, { id }) => {
  try {
    await transaction(Manuscript.knex(), async trx => {
      const deletedVersions = await ManuscriptVersion.query(trx)
        .delete()
        .where({ manuscriptId: id })
        .returning('id')
      const deletedVersionIds = deletedVersions.map(v => v.id)

      const deletedTeams = await Team.query(trx)
        .delete()
        .whereIn('objectId', [...deletedVersionIds, id])
        .returning('id')
      const deletedTeamIds = deletedTeams.map(t => t.id)

      await TeamMember.query(trx)
        .delete()
        .whereIn('teamId', deletedTeamIds)

      await Manuscript.query(trx).deleteById(id)
    })

    return id
  } catch (e) {
    logger.error('Delete manuscript: Transaction failed! Rolling back...')
    throw new Error(e)
  }
}

const handleInvitation = async (_, { action, articleVersionId }, ctx) => {
  const userId = ctx.user

  if (action !== 'accept' && action !== 'reject')
    throw new Error(
      `Invalid action provided to handleInvitation:
       Must be either "accept" or "reject"`,
    )

  try {
    await transaction(Team.knex(), async trx => {
      const reviewerTeamForVersion = await Team.query(trx).findOne({
        objectId: articleVersionId,
        role: 'reviewer',
      })

      if (!reviewerTeamForVersion)
        throw new Error(
          `Handle invitation: No reviewer team found for version ${articleVersionId}`,
        )

      let status
      if (action === 'accept') status = REVIEWER_STATUSES.accepted
      if (action === 'reject') status = REVIEWER_STATUSES.rejected

      await TeamMember.query(trx)
        .patch({ status })
        .where({
          teamId: reviewerTeamForVersion.id,
          userId,
        })

      await Review.query(trx).insert({
        articleVersionId,
        reviewerId: userId,
        status: {
          pending: true,
          submitted: false,
        },
      })
    })

    notify('reviewerInvitationResponse', {
      action,
      userId,
      versionId: articleVersionId,
    })

    return true
  } catch (e) {
    logger.error(e.stack)
    throw new Error(e)
  }
}

// TO DO -- throw if not found
const manuscript = async (_, { id }, ctx) => Manuscript.query().findById(id)

const manuscripts = async (_, { role }, ctx) => {
  const userId = ctx.user
  const sortResult = result => reverse(sortBy(result, 'updated'))

  const baseQuery = () =>
    Manuscript.query()
      .select(
        raw('distinct on (manuscripts.id) manuscript_id'),
        'manuscripts.*',
        'members.status',
      )
      .leftJoin(
        'manuscript_versions as versions',
        'manuscripts.id',
        'versions.manuscript_id',
      )
      .leftJoin('teams', 'versions.id', 'teams.object_id')
      .leftJoin('team_members as members', 'members.team_id', 'teams.id')
      .leftJoin('users', 'users.id', 'members.user_id')
  // .debug()
  // .orderBy('updated', 'desc')

  if (role === 'author') {
    const res = await baseQuery().where({
      role,
      userId,
    })

    return sortResult(res)
  }

  if (role === 'reviewer') {
    const res = await baseQuery()
      .where({
        role,
        userId,
      })
      .whereNot({
        // Reviewers should only see manuscripts when they're invited
        'members.status': REVIEWER_STATUSES.added,
      })

    return sortResult(res)
  }

  if (role === 'editor') {
    /* 
      Editors should NOT be able to 
      - manage their own manuscripts
      - see manuscripts that haven't been submitted yet
    */
    const res = await baseQuery()
      .where({ role: 'author' })
      .whereNot({
        isInitiallySubmitted: false,
        userId,
      })

    return sortResult(res)
  }

  if (role === 'scienceOfficer') {
    const res = await Manuscript.query()
      .leftJoin('teams', 'manuscripts.id', 'teams.object_id')
      .leftJoin('team_members as members', 'members.team_id', 'teams.id')
      .leftJoin('users', 'users.id', 'members.user_id')
      .where({ role, userId })
    // .debug()

    return sortResult(res)
  }

  return null
}

const manuscriptMetadataUpdate = async (_, { data, manuscriptId }, ctx) => {
  try {
    const { doi } = data
    await Manuscript.query().patch({ doi })
    return manuscriptId
  } catch (e) {
    logger.error('Update metadata: Update failed!')
    throw new Error(e)
  }
}

/* NOTE: No auth on this resolver */
const sendChat = async (_, variables, context) => {
  const { input } = variables
  const { message, manuscriptId } = input
  const { user: userId } = context

  const newMessage = {
    content: message,
    timestamp: new Date(),
    user: userId,
  }

  const article = await Manuscript.query().findById(manuscriptId)
  const { communicationHistory } = article

  const chat = communicationHistory ? clone(article.communicationHistory) : []

  chat.push(newMessage)

  await article.$query().patch({ communicationHistory: chat })

  notify('chat', {
    manuscriptId,
    message: newMessage,
    userId,
  })

  return article.id
}

const setDataType = async (_, { manuscriptId, input }, ctx) => {
  const { user: userId } = ctx
  const { dataType } = input
  let updated

  try {
    await transaction(Manuscript.knex(), async trx => {
      const manuscriptItem = await Manuscript.query(trx).findById(manuscriptId)

      if (manuscriptItem.isDataTypeSelected)
        throw new Error('Datatype has already been set')

      updated = await manuscriptItem.$query(trx).patchAndFetch({
        dataType,
        isDataTypeSelected: true,
      })

      if (dataType === 'noDatatype') {
        await ManuscriptVersion.query(trx)
          .patch({ submitted: true })
          .findOne({
            active: true,
            manuscriptId,
          })
      }
    })

    notify('dataTypeSelected', { manuscript: updated, userId })
    return updated.id
  } catch (e) {
    logger.error('Set datatype: Transaction failed! Rolling back...')
    throw new Error(e)
  }
}

module.exports = {
  createManuscript,
  deleteManuscript,
  handleInvitation,
  manuscript,
  manuscriptMetadataUpdate,
  manuscripts,
  sendChat,
  setDataType,
}
