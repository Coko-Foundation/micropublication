const clone = require('lodash/clone')
const merge = require('lodash/merge')

const { Team, TeamMember } = require('@pubsweet/models')

const Manuscript = require('../../manuscript/src/manuscript')
const notify = require('../../services/notify')

const newStatus = {
  decision: {
    accepted: false,
    rejected: false,
    revise: false,
  },
  scienceOfficer: {
    approved: null,
    pending: false,
  },
  submission: {
    datatypeSelected: false,
    full: false,
    initial: false,
  },
  version: 0,
}

const createManuscript = async (_, variables, ctx) => {
  const { user: userId } = ctx

  const manuscript = await new Manuscript({
    status: newStatus,
  }).save()

  // TO DO -- change objectType to manuscript
  // Create teams for manuscript
  const teams = [
    // Author team with current user as member
    {
      // members: [userId],
      name: `author-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'author',
    },

    // Editor team
    {
      // members: [],
      name: `editor-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'editor',
    },

    // Science officer team
    {
      // members: [],
      name: `science-officer-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'scienceOfficer',
    },

    // Reviewer team
    {
      // members: [],
      name: `reviewers-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'reviewers',
    },

    // Invited reviewers team
    {
      // members: [],
      name: `reviewers-invited-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'reviewersInvited',
    },

    // Reviewers that accepted
    {
      // members: [],
      name: `reviewers-accepted-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'reviewersAccepted',
    },

    // Reviewers that rejected
    {
      // members: [],
      name: `reviewers-rejected-${manuscript.id}`,
      objectId: manuscript.id,
      objectType: 'article',
      role: 'reviewersRejected',
    },
  ]

  const createdTeamIds = {}

  /* 
    We unfortunately need to execute these serially, otherwise `user.teams`
    gets corrupted. Replace with `Promise.all` once you stop using `user.teams`.
  */
  /* eslint-disable-next-line no-restricted-syntax */
  for (const teamData of teams) {
    /* eslint-disable-next-line no-await-in-loop */
    await new Team(teamData).save().then(t => {
      createdTeamIds[t.name] = t.id
    })
  }

  await TeamMember.query().insert({
    teamId: createdTeamIds[`author-${manuscript.id}`],
    userId,
  })

  return manuscript.id
}

const saveSubmissionForm = async (_, { input }, ctx) => {
  // console.log('input', input)

  const manuscript = await ctx.connectors.Manuscript.fetchOne(input.id, ctx)
  const update = merge({}, manuscript, input)
  update.authors = input.authors
  update.geneExpression.transgeneUsed = input.geneExpression.transgeneUsed
  update.geneExpression.dnaSequence = input.geneExpression.dnaSequence

  // console.log('update', update)

  const updated = await ctx.connectors.Manuscript.update(input.id, update, ctx)

  return updated.id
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

  const manuscript = await Manuscript.query().findById(manuscriptId)
  const { communicationHistory } = manuscript

  const chat = communicationHistory
    ? clone(manuscript.communicationHistory)
    : []

  chat.push(newMessage)

  await manuscript.$query().patch({ communicationHistory: chat })

  notify('chat', {
    manuscriptId,
    message: newMessage,
    userId,
  })

  return manuscript.id
}

module.exports = {
  createManuscript,
  saveSubmissionForm,
  sendChat,
}
