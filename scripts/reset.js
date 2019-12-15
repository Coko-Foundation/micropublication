// This resets Manuscript and Review tables

const {
  Identity,
  Manuscript,
  ManuscriptVersion,
  Review,
  Team,
  TeamMember,
  User,
} = require('@pubsweet/models')

// Order matters. Do not change arbitrarily.
const deleteAll = async () => {
  await Identity.query().delete()
  await User.query().delete()
  await TeamMember.query().delete()
  await Team.query().delete()

  await ManuscriptVersion.query().delete()
  await Manuscript.query().delete()
  await Review.query().delete()
}

deleteAll()
