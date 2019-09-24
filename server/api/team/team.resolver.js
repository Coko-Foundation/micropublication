const { transaction } = require('objection')
const clone = require('lodash/clone')
const difference = require('lodash/difference')
const pick = require('lodash/pick')

const { Team, TeamMember, User } = require('@pubsweet/models')
const logger = require('@pubsweet/logger')

const Manuscript = require('../../manuscript/src/manuscript')
const notify = require('../../services/notify')

const cleanUpMembership = async (globalTeams, type) => {
  const globalTeam = globalTeams.find(t => t.role === type)
  const globalMemberIdsForType = globalTeam.members.map(m => m.userId)

  // eg. type "editors" will give "editor"
  const manuscriptType = type.slice(0, -1)

  const allManuscriptTeamsForType = await Team.query()
    .eager('users')
    .where({
      role: manuscriptType,
    })

  const toUnassign = []

  allManuscriptTeamsForType.forEach(team => {
    team.users.forEach(user => {
      if (!globalMemberIdsForType.includes(user.id)) {
        toUnassign.push({
          teamId: team.id,
          userId: user.id,
        })
      }
    })
  })

  return Promise.all(
    toUnassign.map(condition =>
      TeamMember.query()
        .delete()
        .where(condition),
    ),
  )
}

/* 
  This ensures that if there are any assigned editors or science officers
  assigned to a manuscript that have been removed from the corresponding global
  team, they are unassigned.
*/
const cleanUpGlobalTeamMembership = async (_, __, ctx) => {
  const globalTeams = await Team.query()
    .eager('members')
    .where({ global: true })

  await cleanUpMembership(globalTeams, 'editors')
  await cleanUpMembership(globalTeams, 'scienceOfficers')

  return true
}

const updateAssignedGlobalUser = async (currentUserId, input, type) => {
  /* 
    Find the editor / science officer team for this manuscript
    If there is an assigned editor / so already, remove them
    Assign the given user id
  */

  const { manuscriptId, userId } = input

  const assignmentTeam = await Team.query().findOne({
    name: `${type}-${manuscriptId}`,
  })

  // There can be only one
  const currentAssignedUser = await TeamMember.query().findOne({
    teamId: assignmentTeam.id,
  })

  if (currentAssignedUser) {
    await TeamMember.query().deleteById(currentAssignedUser.id)
  }

  const newAssignedUser = await TeamMember.query().insert({
    teamId: assignmentTeam.id,
    userId,
  })

  // TO DO -- currentlyWith should be deprecated
  await Manuscript.query()
    .where({
      id: manuscriptId,
    })
    .patch({
      currentlyWith: userId,
    })

  if (currentUserId !== userId) {
    notify('currentlyWith', {
      currentlyWithId: userId,
      object: { id: manuscriptId },
      userId: currentUserId,
    })
  }

  return newAssignedUser.id
}

const teams = async (_, __, ctx) => {
  const allTeams = await Team.query()
  return allTeams
}

// NO AUTH
const updateAssignedEditor = async (_, { input }, ctx) =>
  updateAssignedGlobalUser(ctx.user, input, 'editor')

// NO AUTH
const updateAssignedScienceOfficer = async (_, { input }, ctx) =>
  updateAssignedGlobalUser(ctx.user, input, 'science-officer')

// NO AUTH
const updateReviewerPool = async (_, { input }, ctx) => {
  const { manuscriptId, reviewerIds } = input

  const reviewerTeam = await Team.query()
    .findOne({
      name: `reviewers-${manuscriptId}`,
    })
    .eager('members.user')

  let membersToUpsert = clone(reviewerTeam.members)

  // remove members that have been removed from the team
  membersToUpsert = membersToUpsert.filter(m => reviewerIds.includes(m.user.id))
  // remove unnecessary data
  membersToUpsert = membersToUpsert.map(m => pick(m, ['id', 'user.id']))
  // add new members to array
  const newMemberIds = difference(
    reviewerIds,
    membersToUpsert.map(i => i.user.id),
  )
  newMemberIds.forEach(id => membersToUpsert.push({ user: { id } }))

  const knex = Team.knex()
  try {
    await transaction(knex, async trx => {
      await Team.query(trx).upsertGraph(
        {
          id: reviewerTeam.id,
          members: membersToUpsert,
        },
        { relate: true },
      )
    })
  } catch (e) {
    logger.error('Update reviewer pool: Transaction failed! Rolling back...', e)
  }

  return true
}

const members = async (team, vars, ctx) =>
  TeamMember.query().where({
    teamId: team.id,
  })

const teamMemberUser = async (teamMember, vars, ctx) =>
  User.findById(teamMember.userId)

/* eslint-disable-next-line import/prefer-default-export */
module.exports = {
  cleanUpGlobalTeamMembership,
  members,
  teamMemberUser,
  teams,
  updateAssignedEditor,
  updateAssignedScienceOfficer,
  updateReviewerPool,
}
