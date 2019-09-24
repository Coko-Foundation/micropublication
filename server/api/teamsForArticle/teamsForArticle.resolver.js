const logger = require('@pubsweet/logger')
const { Team } = require('@pubsweet/models')

// NO AUTH
const resolver = async (_, vars, ctx) => {
  const { id } = vars
  let teams

  try {
    teams = await Team.query()
      .eager('[members.user]')
      .where({ objectId: id })
  } catch (e) {
    logger.error(e)
    teams = []
  }

  return teams
}

module.exports = resolver
