// const { v4: uuid } = require('uuid')

const {
  CuratorReview,
  Manuscript,
  ManuscriptVersion,
  Team,
  TeamMember,
  User,
} = require('@pubsweet/models')

const clearDb = require('./helpers/clearDb')

describe('Curator Review Model', () => {
  beforeAll(() => clearDb())
  afterEach(() => clearDb())

  afterAll(() => {
    const knex = ManuscriptVersion.knex()
    knex.destroy()
  })

  test('Creates new version', async () => {
    const manuscript = await Manuscript.query().insert({})
    const firstVersion = await ManuscriptVersion.query().insert({
      manuscriptId: manuscript.id,
    })

    const firstAuthorTeam = await Team.query().insert({
      name: `author-${firstVersion.id}`,
      objectId: firstVersion.id,
      objectType: 'manuscriptVersion',
      role: 'author',
    })

    // first reviewer team
    await Team.query().insert({
      name: `reviewer-${firstVersion.id}`,
      objectId: firstVersion.id,
      objectType: 'manuscriptVersion',
      role: 'reviewer',
    })

    // assign an author to first version
    const author = await User.query().insert({})
    await TeamMember.query().insert({
      teamId: firstAuthorTeam.id,
      userId: author.id,
    })

    // create curator team for manuscript and assign a curator
    const curatorTeam = await Team.query().insert({
      role: 'curator',
      objectId: manuscript.id,
      objectType: 'article',
    })
    const curator = await User.query().insert({})
    await TeamMember.query().insert({
      teamId: curatorTeam.id,
      userId: curator.id,
    })

    // There should now be a curator review for the first version
    const firstCuratorReview = await CuratorReview.query().findOne({
      manuscriptVersionId: firstVersion.id,
    })
    expect(firstCuratorReview).toBeDefined()

    await firstVersion.makeNewVersion()

    const versions = await ManuscriptVersion.query().where({
      manuscriptId: manuscript.id,
    })

    // new version should have been created
    expect(versions).toHaveLength(2)

    const secondVersion = versions.find(v => v.id !== firstVersion.id)

    const secondVersionTeams = await Team.query().where({
      objectId: secondVersion.id,
    })

    const secondAuthorTeam = secondVersionTeams.find(v => v.role === 'author')
    const secondReviewerTeam = secondVersionTeams.find(
      v => v.role === 'reviewer',
    )

    // new version should already have author and reviewer teams
    expect(secondVersionTeams).toHaveLength(2)
    expect(secondAuthorTeam).toBeDefined()
    expect(secondReviewerTeam).toBeDefined()

    const secondVersionAuthors = await TeamMember.query().where({
      teamId: secondAuthorTeam.id,
    })

    // new author team should have copied over authors from previous version
    expect(secondVersionAuthors).toHaveLength(1)
    expect(secondVersionAuthors[0].userId).toEqual(author.id)

    // there should now be a curator review for the second version
    const secondCuratorReview = await CuratorReview.query().findOne({
      manuscriptVersionId: secondVersion.id,
    })
    expect(secondCuratorReview).toBeDefined()
  })
})
