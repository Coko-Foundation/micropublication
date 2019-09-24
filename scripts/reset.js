// This resets Manuscript and Review tables

const {
  Identity,
  Manuscript,
  Review,
  Team,
  TeamMember,
  User,
} = require('@pubsweet/models')

const deleteAll = async () => {
  await Identity.query().delete()
  await Manuscript.query().delete()
  await Review.query().delete()
  await Team.query().delete()
  await TeamMember.query().delete()
  await User.query().delete()
}

deleteAll()
