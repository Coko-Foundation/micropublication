const { Team, TeamMember } = require('@pubsweet/models')
const logger = require('@pubsweet/logger')

// Removes the word "external" and fixes camelCase
// eg. externalReviewersInvited -> reviewersInvited
const getCorrespondingType = type =>
  type
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .slice(1)
    .map((i, pos) => {
      if (pos === 0) return i.toLowerCase()
      return i
    })
    .join('')

const baseMessage = 'Migrate external teams:'
const tableDoesNotExistMessage =
  'Most likely "external_team" table does not exist'

exports.up = async knex => {
  let externalTeams = []

  try {
    // Only get external teams that actually have members
    externalTeams = await knex('external_team').where(
      knex.raw(`jsonb_array_length("members"::jsonb) > 0`),
    )
  } catch (e) {
    logger.error(
      `${baseMessage} Failed to get external teams! ${tableDoesNotExistMessage}`,
      e,
    )
  }

  await Promise.all(
    externalTeams.map(async team => {
      const type = getCorrespondingType(team.teamType)
      const objectId = team.manuscriptId
      const { members } = team

      try {
        const targetTeam = await Team.query().findOne({
          objectId,
          role: type,
        })

        const data = members.map(member => ({
          teamId: targetTeam.id,
          userId: member,
        }))

        const exists = TeamMember.query().where(data)

        if (exists)
          logger.error(`${baseMessage} Team members already exist!`, data)
        if (!exists) await TeamMember.query().insert(data)

        await knex('external_team')
          .where({
            id: team.id,
          })
          .del()
      } catch (error) {
        logger.error(`${baseMessage} Team member insertion failed!`)
        throw new Error(error)
      }
    }),
  )
}
