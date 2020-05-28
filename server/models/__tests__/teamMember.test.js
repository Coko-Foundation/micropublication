const { TEAMS: ROLES, REVIEWER_STATUSES } = require('../../api/constants')

const {
  Manuscript,
  ManuscriptVersion,
  Team,
  TeamMember,
  User,
} = require('@pubsweet/models')

const clearDb = require('./helpers/clearDb')

const expectManuscriptsToBeTiedToRole = async role => {
  const { user, manuscript } = await insertNewUserWithRole(role)
  const manuscriptIds = await TeamMember.manuscriptIdsWithRole(role, user.id)

  expect(manuscriptIds).toContain(manuscript.id)
}

const insertNewUserWithRole = async role => {
  const user = await User.query().insert({})
  const manuscript = await Manuscript.query().insert({})
  const manuscriptTeam = await Team.query().insert({
    role,
    objectId: manuscript.id,
    objectType: 'article',
  })
  await Team.addMember(manuscriptTeam.id, user.id)
  return { user, manuscript }
}

describe('Team Member Model', () => {
  beforeAll(() => clearDb())
  afterEach(() => clearDb())

  afterAll(() => {
    const knex = User.knex()
    knex.destroy()
  })

  test('should return manuscript ids where user is author', async () => {
    const role = ROLES.AUTHOR
    const user = await User.query().insert({})
    const manuscript = await Manuscript.query().insert({})
    const manuscriptVersion = await ManuscriptVersion.query().insert({
      manuscriptId: manuscript.id,
    })
    const manuscriptTeam = await Team.query().insert({
      role,
      objectId: manuscriptVersion.id,
      objectType: 'manuscriptVersion',
    })
    await Team.addMember(manuscriptTeam.id, user.id)
    const manuscriptIds = await TeamMember.manuscriptIdsWithRole(role, user.id)

    expect(manuscriptIds).toContain(manuscript.id)
  })

  test('should return manuscript ids and manuscript version ids where user is reviewer', async () => {
    const role = ROLES.REVIEWER
    const user = await User.query().insert({})
    const manuscript = await Manuscript.query().insert({})
    const manuscriptVersion = await ManuscriptVersion.query().insert({
      manuscriptId: manuscript.id,
    })
    const manuscriptTeam = await Team.query().insert({
      role,
      objectId: manuscriptVersion.id,
      objectType: 'manuscriptVersion',
    })
    await Team.addMember(manuscriptTeam.id, user.id, {
      status: REVIEWER_STATUSES.accepted,
    })
    const manuscriptVersionIds = await TeamMember.manuscriptVersionIdsWithRole(
      role,
      user.id,
      REVIEWER_STATUSES.accepted,
    )
    const manuscriptIds = await TeamMember.manuscriptIdsWithRole(role, user.id)

    expect(manuscriptIds).toContain(manuscript.id)

    expect(manuscriptIds).toContain(manuscript.id)
    expect(manuscriptVersionIds).toContain(manuscriptVersion.id)
  })

  /* eslint-disable-next-line jest/expect-expect */
  test('should return manuscript ids where user is editor', async () => {
    await expectManuscriptsToBeTiedToRole(ROLES.EDITOR)
  })

  /* eslint-disable-next-line jest/expect-expect */
  test('should return manuscript ids where user is science officer', async () => {
    await expectManuscriptsToBeTiedToRole(ROLES.SCIENCE_OFFICER)
  })

  /* eslint-disable-next-line jest/expect-expect */
  test('should return manuscript ids where user is section editor', async () => {
    await expectManuscriptsToBeTiedToRole(ROLES.SCIENCE_OFFICER)
  })

  /* eslint-disable-next-line jest/expect-expect */
  test('should return manuscript ids where user is curator', async () => {
    await expectManuscriptsToBeTiedToRole(ROLES.CURATOR)
  })

  test('should throw an error if no valid role is provided', async () => {
    await expect(
      TeamMember.manuscriptIdsWithRole('invalid-role', 1),
    ).rejects.toThrow(new Error('No valid role provided'))
  })
})
