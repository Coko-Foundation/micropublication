const { transaction } = require('objection')

const { Identity, Team, TeamMember, User } = require('@pubsweet/models')
const logger = require('@pubsweet/logger')

// NO AUTH
const addExternalReviewer = async (_, { input }, ctx) => {
  const { articleId, email, givenNames, surname } = input

  const userExists = await Identity.query().findOne({ email })

  let user
  // TO DO -- Give feedback that user already exists
  if (userExists) {
    user = userExists
  } else {
    try {
      const knex = User.knex()
      await transaction(knex, async trx => {
        user = await User.query(trx).insert({
          agreedTc: false,
          givenNames,
          surname,
        })

        await Identity.query(trx).insert({
          email,
          isConfirmed: false,
          isDefault: true,
          userId: user.id,
        })
      })
    } catch (e) {
      logger.error(e)
      throw new Error('Add external reviewer: User creation failed!')
    }
  }

  const reviewersTeam = await Team.query().findOne({
    objectId: articleId,
    role: 'reviewers',
  })

  if (!reviewersTeam)
    throw new Error('Add external reviewer: Reviewers team does not exist')

  let teamMember

  const where = {
    teamId: reviewersTeam.id,
    userId: user.id,
  }

  teamMember = await TeamMember.query().findOne(where)
  if (teamMember) {
    throw new Error(
      'Add external reviewer: User has already been added to reviewer team',
    )
  } else {
    teamMember = await TeamMember.query().insert({
      teamId: reviewersTeam.id,
      userId: user.id,
    })
  }

  return teamMember.id
}

module.exports = addExternalReviewer
