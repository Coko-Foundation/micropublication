const config = require('config')
const cheerio = require('cheerio')
const without = require('lodash/without')
const isEmpty = require('lodash/isEmpty')

const mailer = require('@pubsweet/component-send-email')
const {
  CuratorReview,
  Identity,
  Manuscript,
  ManuscriptVersion,
  Review,
  Team,
  User,
} = require('@pubsweet/models')

/* Helpers */

const baseUrl = config.get('pubsweet-server.baseUrl')
const dashboardUrl = `${baseUrl}/dashboard`
const dashboardLink = `
  <p>
    <a href="${dashboardUrl}">
      View it on your dashboard
    </a>
  </p>
`
const publishingEditorEmail =
  'Publishing Editor <publishingeditor@micropublication.org>'

const formatManuscriptTitle = str => {
  const $ = cheerio.load(str)
  /* eslint-disable-next-line no-param-reassign */
  const formatted = $('p').each((i, item) => (item.tagName = 'span'))
  return formatted
}

const getArticleUrl = articleId => `${baseUrl}/article/${articleId}`
const getArticleLink = articleId => `
  <p>
    <a href="${getArticleUrl(articleId)}">
      View it on the microPublication platform.
    </a>
  </p>
`

const getAssignedEditorIds = async manuscriptId => {
  const editorTeam = await Team.query()
    .findOne({
      objectId: manuscriptId,
      role: 'editor',
    })
    .eager('users')

  const sectionEditorTeam = await Team.query()
    .findOne({
      objectId: manuscriptId,
      role: 'sectionEditor',
    })
    .eager('users')

  const editorIds = editorTeam.users.map(u => u.id)
  const sectionEditorIds = sectionEditorTeam.users.map(u => u.id)

  return [...editorIds, ...sectionEditorIds]
}

// Try to get assigned editors. If not found, return all editors.
const getAssignedOrAllEditorIds = async manuscriptId => {
  const assignedEditorIds = await getAssignedEditorIds(manuscriptId)

  if (isEmpty(assignedEditorIds)) return getEditorIds()
  return assignedEditorIds
}

const getAssignedScienceOfficerIds = async manuscriptId => {
  const scienceOfficerTeam = await Team.query()
    .findOne({
      objectId: manuscriptId,
      role: 'scienceOfficer',
    })
    .eager('users')

  return scienceOfficerTeam.users.map(u => u.id)
}

const getAuthorIds = async versionId => {
  const authorTeam = await Team.query()
    .findOne({
      objectId: versionId,
      role: 'author',
    })
    .eager('users')

  return authorTeam.users.map(u => u.id)
}

const getAuthorEmails = async versionId => {
  const authorIds = await getAuthorIds(versionId)

  const authors = await Promise.all(
    authorIds.map(async authorId => User.findById(authorId)),
  )

  const identities = await Promise.all(
    authors.map(user =>
      Identity.query().findOne({
        isDefault: true,
        userId: user.id,
      }),
    ),
  )

  const emails = identities.map(identity => identity.email).join(',')
  return emails
}

const getCurrentUser = async context => {
  const { userId } = context
  return User.findById(userId)
}

const getEditorIds = async () => {
  const editorTeam = await Team.query()
    .findOne({
      global: true,
      role: 'editors',
    })
    .eager('users')

  return editorTeam.users.map(u => u.id)
}

const getEditorEmails = async () => {
  const editorIds = await getEditorIds()
  return getEmailsByUserIds(editorIds)
}

const getEmailsByUserIds = async userIds => {
  const users = await Promise.all(userIds.map(async id => User.findById(id)))

  const identities = await Promise.all(
    users.map(async user =>
      Identity.query().findOne({
        isDefault: true,
        userId: user.id,
      }),
    ),
  )

  const emails = identities.map(identity => identity.email).join(',')
  return emails
}

const getFirstVersion = async manuscriptId =>
  ManuscriptVersion.query()
    .leftJoin(
      'manuscripts',
      'manuscripts.id',
      'manuscript_versions.manuscript_id',
    )
    .select('manuscript_versions.*', 'isInitiallySubmitted')
    .where({
      isInitiallySubmitted: true,
      manuscriptId,
    })
    .orderBy('created', 'asc')
    .first()

const getLastSubmittedVersion = async manuscriptId =>
  ManuscriptVersion.query()
    .where({
      manuscriptId,
      submitted: true,
    })
    .orderBy('created', 'desc')
    .first()

const getLastVersion = async manuscriptId =>
  ManuscriptVersion.query()
    .where({ manuscriptId })
    .orderBy('created', 'desc')
    .first()

const getReviewById = async reviewId =>
  Review.query()
    .findById(reviewId)
    .throwIfNotFound()

// const getManuscriptById = async id =>
//   Manuscript.query()
//     .findById(id)
//     .throwIfNotFound()

// const getScienceOfficerIds = async () => {
//   const globalTeams = await Team.findByField('global', true)
//   const scienceOfficerTeam = globalTeams.find(
//     t => t.role === 'scienceOfficers',
//   )
//   return scienceOfficerTeam.members
// }

const getVersionById = async id =>
  ManuscriptVersion.query()
    .findById(id)
    .throwIfNotFound()

const getUserById = async userId => User.findById(userId)

const sendEmail = data => {
  const { content, subject, to } = data

  const emailData = {
    from: config.get('mailer.from'),
    html: `<p>${content}</p>`,
    subject: `${subject}`,
    text: content,
    to,
  }

  mailer.send(emailData)
}

const toRegularText = text =>
  text
    // insert a space before all caps
    .replace(/([A-Z])/g, ' $1')
    // uppercase the first character
    .replace(/^./, str => str.toUpperCase())

/* End Helpers */

/* 
  Sends article acceptance email to author
*/
const articleAccepted = async context => {
  const { version } = context
  const authorEmails = await getAuthorEmails(version.id)

  const content = `
    <p>
      Your article "${formatManuscriptTitle(version.title)}" 
      has been accepted by the editors!
    </p>
    <h4>
      Decision letter:
    </h4>
    <p>
      ${version.decisionLetter}
    </p>
    ${dashboardLink}
  `

  const data = {
    content,
    subject: 'Article accepted',
    to: authorEmails,
  }

  sendEmail(data)
}

/* 
  Sends article declined email to author
*/
const articleDeclined = async context => {
  const { version } = context
  const accountEmail = await getAuthorEmails(version.id)

  const authorEmails = version.authors
    .filter(
      a =>
        accountEmail !== a.email &&
        (a.submittingAuthor || a.correspondingAuthor),
    )
    .map(a => a.email)
  /*
  const content = `
    <p>
      Your article "${formatManuscriptTitle(version.title)}" 
      has been declined by the editors.
    </p>
    <h4>
      Decision letter:
    </h4>
    <p>
      ${version.decisionLetter}
    </p>
    ${dashboardLink}
  `
*/

  const data = {
    content: version.decisionLetter,
    subject: 'Article declined',
    to: [...authorEmails, accountEmail],
  }

  sendEmail(data)
}

const articleProof = async context => {
  const { version } = context

  const accountEmail = await getAuthorEmails(version.id)

  const authorEmails = version.authors
    .filter(
      a =>
        accountEmail !== a.email &&
        (a.submittingAuthor || a.correspondingAuthor),
    )
    .map(a => a.email)

  /*
  const authorIds = await getAuthorIds(version.id)
  const authors = await Promise.all(
    authorIds.map(async authorId => User.findById(authorId)),
  )
  const authorNames = await Promise.all(authors.map(async a => a.displayName))

  const pdfUrl = config.get('pdfUrl')
  const proofLink = `${pdfUrl}${version.manuscriptId}`

  const content = `
    <p>
    Dear ${authorNames.join('. ')},
    </p>
    <p>
    We are happy to let you know that your article has been accepted for publication. Congratulations!
    </p>
    <p>
    Please take a careful look at the pre-production proofs of your article: <a href="${proofLink}">proof download</a>.
    </p>
    <p>
    Please make sure there are no typos, errors or omissions in your article, including your title, author names, affiliations, 
    reagents, etc. in addition to your reported results. These are little things that if wrong will still require a separate 
    corrigendum article if they need correction after publication.
    </p>
    <p>
    Please make any change or approve the current version by following this <a href="${getArticleUrl(
      version.manuscriptId,
    )}">link</a>.
    </p>
    <p>
    You will still get a chance to see the final version before publication.<br />
    Please return your corrections within 72 hours. If you are unable to return your corrections within 72 hours, let us know.<br />
    Do not hesitate to contact us if you have any questions.
    </p>
    <p>
    We look forward to publishing your work.
    </p>
    <p>
    Best wishes,
    </p>
    <p>
    The microPublication Editors
    </p>
  `
  */

  const data = {
    content: version.decisionLetter,
    subject: 'Article Proofs',
    to: [...authorEmails, accountEmail],
  }

  sendEmail(data)
}

/*
const articlePublish = async context => {
  const { version } = context
  const authorIds = await getAuthorIds(version.id)
  const authors = await Promise.all(
    authorIds.map(async authorId => User.findById(authorId)),
  )

  const authorNames = await Promise.all(authors.map(async a => a.displayName))

  const authorEmails = await getAuthorEmails(version.id)

  const manuscript = await Manuscript.query().findById(version.manuscriptId)

  // DOI looks like 10.17912/micropub.biology.000118 but we need it to be micropub-biology-000118
  const doiForUrl = manuscript.doi.replace('.', '-').split('/')

  const url = `https://micropublicarion.org/journals/biology/${doiForUrl[1]}`

  const content = `
    <p>Dear ${authorNames.join('. ')},</p>

    <p>Congratulations on your new publication!
    We are pleased to let you know that your microPublication is now available online.
    You can access it here: <a href="${url}">${url}</a></p>

    <p>Thank you for submitting your data to us. We look forward to working with you again in the future.</p>

    <p>Best wishes,</p>

    <p>The microPublication Team</p>
  `

  const data = {
    content,
    subject: 'Article ready to publish',
    to: authorEmails,
  }

  sendEmail(data)
}
*/

const articlePublish = async context => {
  const { version } = context

  const authorIds = await getAuthorIds(version.id)
  const authors = await Promise.all(
    authorIds.map(async authorId => User.findById(authorId)),
  )
  const authorNames = await Promise.all(authors.map(async a => a.displayName))
  const authorEmails = await getAuthorEmails(version.id)

  const manuscript = await Manuscript.query().findById(version.manuscriptId)

  const {
    categories,
    doi,
    dbReferenceId,
    history,
    species,
    submissionTypes,
  } = manuscript

  const speciesText =
    species && species.length > 0
      ? species.join(',')
      : '<span style="color: red;">Species needs to be set</span>'
  const categoriesText =
    categories && categories.length > 0
      ? categories.join(',')
      : '<span style="color: red;">Categories need to be set</span>'
  const submissionTypesText =
    submissionTypes && submissionTypes.length > 0
      ? submissionTypes.join(',')
      : '<span style="color: red;">Submission types need to be set</span>'
  const dbReferenceIdText = dbReferenceId || 'None'
  const doiText = doi || '<span style="color: red;">DOI needs to be set</span>'
  const submitted =
    new Date(history.received).toLocaleString('en-US', {
      timeZone: 'America/Los_Angeles',
    }) || '<span style="color: red;">Not set</span>'
  const revisionReceived =
    new Date(history.revisionReceived).toLocaleString('en-US', {
      timeZone: 'America/Los_Angeles',
    }) || '<span style="color: red;">Not set</span>'
  const accepted =
    new Date(history.accepted).toLocaleString('en-US', {
      timeZone: 'America/Los_Angeles',
    }) || '<span style="color: red;">Not set</span>'

  const manuscriptVersions = await ManuscriptVersion.query().where({
    manuscriptId: version.manuscriptId,
  })

  // const reviewers = []

  const reviewers = await Promise.all(
    manuscriptVersions.map(async manuscriptVersion => {
      const reviews = await Review.query().where({
        articleVersionId: manuscriptVersion.id,
      })

      const reviewedBy = await Promise.all(
        reviews.map(async review => {
          if (review.status.submitted) {
            const reviewerObject = await getUserById(review.reviewerId)
            const reviewerName = await reviewerObject.displayName
            const openAcknowledgement = review.openAcknowledgement
              ? 'Open Acknowledgement'
              : 'Anonymous Reviewer'
            // reviewers.push(`${reviewerName} (${openAcknowledgement})`)
            return `${reviewerName} (${openAcknowledgement})`
          }
          return null
        }),
      )
      return reviewedBy.join('; ')
    }),
  )

  const reviewedByString = reviewers.filter(reviewer => reviewer).join('; ')

  const content = `
    <p>Dear Publishing Editor,</p>

    <p>A new submission is ready for publication.</p>

    <p>
    ${formatManuscriptTitle(version.title)}<br />
    ${authorNames.join(',')}<br />
    ${authorEmails}
    </p>

    <p>
    METADATA<br />
    SPECIES: ${speciesText}<br />
    CATEGORIES: ${categoriesText}<br />
    SUBMISSION: ${submissionTypesText}<br />
    DOI: ${doiText} <br />
    DB Reference ID: ${dbReferenceIdText}
    </p>

    <p>
    Received: ${submitted}<br />
    Revision Received: ${revisionReceived}<br />
    Accepted: ${accepted}
    </p>

    <p>
    Reviewer(s)<br />
    ${reviewedByString}
    </p>

    <p>
    Please import the article through this page:<br />
    <a href="https://www.micropublication.org/import-from-micropubapp/">https://www.micropublication.org/import-from-micropubapp/</a>
    </p>

    <p>
    Make sure you select the correct submission and click on 'Import into WP'
    </p>
  `
  const data = {
    content,
    subject: 'A paper is ready',
    to: publishingEditorEmail,
  }

  sendEmail(data)
}

/* 
  Sends article rejection email to author
*/
const articleRejected = async context => {
  const { version } = context
  const accountEmail = await getAuthorEmails(version.id)

  const authorEmails = version.authors
    .filter(
      a =>
        accountEmail !== a.email &&
        (a.submittingAuthor || a.correspondingAuthor),
    )
    .map(a => a.email)

  /*
  const content = `
    <p>
      Your article "${formatManuscriptTitle(version.title)}" 
      has been rejected by the editors.
    </p>
    <h4>
      Decision letter:
    </h4>
    <p>
      ${version.decisionLetter}
    </p>
    ${dashboardLink}
  `
  */

  const data = {
    content: version.decisionLetter,
    subject: 'Article rejected',
    to: [...authorEmails, accountEmail],
  }

  sendEmail(data)

  const publishingEditorContent = `
    <p>
    Dear Publishing Editor,
    </p>
    
    <p>
    A new submission has been rejected.
    </p>

    <p>
    ${formatManuscriptTitle(version.title)}
    </p>

    <p>
    Please go here<br />
    <a href="https://www.micropublication.org/import-from-micropubapp/">https://www.micropublication.org/import-from-micropubapp/</a>
    </p>

    <p>
    Make sure you select the correct submission and click on 'Import into WP'
    </p>
  `

  const publishingEditorData = {
    content: publishingEditorContent,
    subject: 'A paper is rejected',
    to: publishingEditorEmail,
  }

  sendEmail(publishingEditorData)
}

/* 
  Sends request for article revision to author
*/
const articleRevision = async context => {
  const { version } = context
  const accountEmail = await getAuthorEmails(version.id)

  const authorEmails = version.authors
    .filter(
      a =>
        accountEmail !== a.email &&
        (a.submittingAuthor || a.correspondingAuthor),
    )
    .map(a => a.email)

  /*
  const authorTeam = await Team.query()
    .findOne({
      objectId: version.id,
      role: 'author',
    })
    .eager('users')

  const authorNames = await Promise.all(
    authorTeam.users.map(async author => User.getDisplayName(author)),
  )

  const content = `
    <p>Dear ${authorNames.join(', ')}
    <p>
     Your article "${formatManuscriptTitle(
       version.title,
     )}" has been accepted, with revisions.
    </p>
    <p>
    We kindly ask you to address each point and summarize your changes 
    in the ‘Comments to Editor’ section on the platform. In order to 
    expedite the processing of your revised manuscript, please be as 
    specific as possible in your responses.
    </p>
    <h4>
      Decision letter:
    </h4>
    <p>
      ${version.decisionLetter}
    </p>
    ${getArticleLink(version.manuscriptId)}
  `
  */

  const data = {
    content: version.decisionLetter,
    subject: 'Article revision requested',
    to: [...authorEmails, accountEmail],
  }

  sendEmail(data)
}

/* 
  Sends email when the chat in the editor panel is used.
  Email is sent to all other assigned editors / science officers.
*/
const chat = async context => {
  const { messageContent, manuscriptId, reviewerId, type, userId } = context

  const user = await getUserById(userId)

  /*
    Generally, send the message to the assigned editor(s).
    If none are found, just send it to all global editors.
  */
  let editorIds
  const assignedEditorIds = await getAssignedEditorIds(manuscriptId)
  if (isEmpty(assignedEditorIds)) {
    editorIds = await getEditorIds()
  } else {
    editorIds = assignedEditorIds
  }

  /*
    Get the latest submitted version, so that the authors are the last authors
    that have been known to the editors. Same for the title.
    If there is no submitted version (after initial submission, before full),
    just get the first version of the manuscript (provided it's been submitted at all).
  */
  let version
  const lastSubmittedVersion = await getLastSubmittedVersion(manuscriptId)
  if (!lastSubmittedVersion) {
    version = await getFirstVersion(manuscriptId)
  } else {
    version = lastSubmittedVersion
  }
  if (!version) throw new Error('Email: Chat: No version found!')

  let otherIds
  if (type === 'scienceOfficer') {
    otherIds = await getAssignedScienceOfficerIds(manuscriptId)
  }
  if (type === 'author') {
    otherIds = await getAuthorIds(version.id)
  }
  if ((type === 'reviewer' || type === 'curator') && reviewerId) {
    otherIds = [reviewerId]
  }

  // Send to all assigned editor and scienceOfficer ids, apart form sender
  const assigned = new Set([...editorIds, ...otherIds])
  assigned.delete(userId)

  const users = await Promise.all(
    [...assigned].map(id => User.query().findById(id)),
  )

  const identities = await Promise.all(
    users.map(u =>
      Identity.query().findOne({
        isDefault: true,
        userId: u.id,
      }),
    ),
  )
  const sendTo = identities.map(u => u.email).join(',')

  const content = `
    <p>
      User ${user.username} sent the following message for article
      "${formatManuscriptTitle(version.title)}":
    </p>
    <p>
      ${messageContent}
    </p>
    ${getArticleLink(manuscriptId)}
  `

  const data = {
    content,
    subject: 'New chat message',
    to: sendTo,
  }

  sendEmail(data)
}

/* 
  Send email to editors when a curator assessment is submitted
*/
const curationSubmitted = async context => {
  const { reviewId } = context

  const review = await CuratorReview.query()
    .findById(reviewId)
    .throwIfNotFound()

  const { manuscriptVersionId, curatorId } = review

  const version = await getVersionById(manuscriptVersionId)
  const reviewer = await getUserById(curatorId)
  const reviewerEmail = await getEmailsByUserIds([curatorId])
  const reviewerName = await reviewer.displayName

  const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
  const editorEmails = await getEmailsByUserIds(editorIds)

  const content = `
    <p>
      User ${reviewer.username} just submitted an assessment for article 
      "${formatManuscriptTitle(version.title)}"!
    </p>
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: 'Curator assessment submitted',
    to: editorEmails,
  }

  sendEmail(data)

  const reviewerContent = `
    <p>
      Dear ${reviewerName},
    </p>
    <p>
      Thank you for assessing. We appreciate your time and effort.
    </p>
    <p>
      microPublication Editorial Team
    </p>
  `

  const reviewerData = {
    content: reviewerContent,
    subject: 'Curator assessment submitted',
    to: reviewerEmail,
  }

  sendEmail(reviewerData)
}

/*
  Sends email to user when the "Send to science officer / editor" is clicked
*/
const currentlyWith = async context => {
  const { currentlyWithId, manuscriptId } = context
  const version = await getLastSubmittedVersion(manuscriptId)

  const identity = await Identity.query().findOne({
    isDefault: true,
    userId: currentlyWithId,
  })
  const sendTo = identity.email
  const currentUser = await getCurrentUser(context)

  const content = `
    <p>
      Your attention was requested by user ${currentUser.username} on article
      "${formatManuscriptTitle(version.title)}".
    </p>
    ${getArticleLink(manuscriptId)}
  `

  const data = {
    content,
    subject: 'Attention requested',
    to: sendTo,
  }

  sendEmail(data)
}

/* 
  Sends email to authors that a data type has been selected on their article
*/
const dataTypeSelected = async context => {
  const { manuscript } = context
  const version = await getLastVersion(manuscript.id)
  const authorEmails = await getAuthorEmails(version.id)
  const noDatatype = manuscript.dataType === 'noDatatype'

  const content = noDatatype
    ? `
        <p>
          Your article "${formatManuscriptTitle(version.title)}" 
          is now with the editorial team for review.
        </p>
        ${getArticleLink(manuscript.id)}
      `
    : `
        <p>
          You can now complete your full submission! Scroll down to the bottom 
          of the submission and fill out the relevant fields.
        </p>
        <p>
          The microPublication editors assigned your article 
          "${formatManuscriptTitle(version.title)}"
          the "${toRegularText(manuscript.dataType)}" data type.
        </p>
        ${getArticleLink(manuscript.id)}
      `

  const data = {
    content,
    subject: 'Data type selected for submission',
    to: authorEmails,
  }

  sendEmail(data)
}

/* 
  Sends email to editors that an article is now fully submitted
*/
const fullSubmission = async context => {
  // const manuscript = await getManuscript(context)
  const { version } = context
  const currentUser = await getCurrentUser(context)

  /*
    There is one case (when 'no datatype' datatype is chosen) where the editor
    triggers the full submission, not the author. In this scenario, send the
    email to all other editors.
  */
  let editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)

  const isCurrentUserEditor = editorIds.includes(currentUser.id)
  if (isCurrentUserEditor) editorIds = without(editorIds, currentUser.id)
  const editorEmails = await getEmailsByUserIds(editorIds)

  const message = isCurrentUserEditor
    ? `
        <p>
          Article "${formatManuscriptTitle(version.title)}" has been fully
          submitted and is now ready for review.
        </p>
      `
    : `
        <p>
          User ${currentUser.username} just finished the full submission for
          article "${formatManuscriptTitle(version.title)}".
        </p>
      `

  const content = `
    ${message}
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: 'Full Submission',
    to: editorEmails,
  }

  sendEmail(data)
}

/*
  Sends email with email verification token to new users
*/
const identityVerification = async context => {
  const { confirmationToken, email } = context
  const link = `${baseUrl}/email-verification/${confirmationToken}`

  const content = `
    <p>Thank you for signing up!</p>
    <p>Click on <a href="${link}">this link</a> to verify your account.</p>
  `

  const data = {
    content,
    subject: 'Account Verification',
    to: email,
  }

  sendEmail(data)
}

/* 
  Sends email that a new article has been submitted
*/
const initialSubmission = async context => {
  const editorEmails = await getEditorEmails()
  const { version } = context
  const currentUser = await getCurrentUser(context)
  const name = await currentUser.displayName

  /**
   * Send email to editors that there is a new submission
   */
  const content = `
    <p>There has been a new submission!</p>
    <p>
      User ${name} just submitted article "${formatManuscriptTitle(
    version.title,
  )}".
    </p>
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: 'New Submission',
    to: editorEmails,
  }

  sendEmail(data)

  /**
   * Send email to submitting author that their submission was successfully
   * received.
   */
  const authorName = await currentUser.displayName
  const authorEmail = await getEmailsByUserIds([currentUser.id])
  const authorContent = `
    <p>Dear ${authorName},</p>
    <p>
      Thank you for submitting your data to microPublication Biology.
      <br />
      This message is to acknowledge receipt of your submission.
    </p>
    <p>We will keep you posted.</p>
    <p>Best wishes,</p>
    <p>The microPublication Team</p>
  `

  const authorData = {
    content: authorContent,
    subject: 'New Submission',
    to: authorEmail,
  }

  sendEmail(authorData)

  /**
   * Send email to co-authors that they were included in a submission
   */
  const authorEmails = version.authors
    .map(author => author.email)
    .filter(email => email !== authorEmail[0])

  const coAuthorContent = `
    <p>
      This message is to inform you that you are listed as a co-author on the 
      manuscript "${formatManuscriptTitle(
        version.title,
      )}", which was recently submitted to microPublication Biology.
    </p>
    
    <p>
      ${authorName} is responsible for communicating with the journal and 
      managing communication between co-authors for this article. Please 
      contact this author directly with any queries you may have related to 
      this manuscript.
    </p>
    
    <p>
      If you have any further concerns you are welcome to contact us 
      directly at 
      <a href="mailto:editors@micropublication.org">
        editors@micropublication.org
      </a>.
    </p>
  `

  const coAuthorData = {
    content: coAuthorContent,
    subject: 'New Submission',
    to: authorEmails,
  }

  sendEmail(coAuthorData)
}

const passwordUpdate = async context => {
  const { userId } = context
  const email = await getEmailsByUserIds([userId])

  const content = `
    <p>
      Your password has been successfully updated.
      <br/>
      If you did not initiate this change, please contact us at contact@micropublication.org.
    </p>
  `

  const data = {
    subject: 'Password changed',
    content,
    to: email,
  }

  sendEmail(data)
}

/* 
  Sends an email to the reviewer. The editor triggers this manually to
  draw the reviewer's attention to a specific manuscript (most likely because
  of a new version).
*/
const reinviteReviewer = async context => {
  const { manuscriptId, reviewerId } = context
  // const manuscript = await getManuscriptById(manuscriptId)
  const version = await getLastSubmittedVersion(manuscriptId)

  const userToNotify = await getUserById(reviewerId)
  const userToNotifyIdentity = await Identity.query().findOne({
    isDefault: true,
    userId: userToNotify.id,
  })
  // const currentUser = await getCurrentUser(context)

  const content = `
    <p>
      Please see the revised version for the article "${formatManuscriptTitle(
        version.title,
      )}" and let us know if you are satisfied with the author's revisions.
    </p>
    ${dashboardLink}
  `

  const data = {
    content,
    subject: 'Attention requested',
    to: userToNotifyIdentity.email,
  }

  sendEmail(data)
}

const requestResetPassword = async context => {
  const { email, link } = context

  const content = `
    <p>
      Follow the link below to reset your password in the microPublication
      platform.

      <br/>

      This link will be valid for 24 hours.
    </p>

    <p>
      <a href="${link}">Reset your password</a>
    </p>
  `

  const data = {
    subject: 'Password reset',
    content,
    to: email,
  }

  sendEmail(data)
}

const requestResetPasswordEmailNotFound = async context => {
  const { email } = context

  const content = `
    <p>
      You or someone else tried to change the password of an account using this 
      email address.

      <br/>

      The requested change failed, as this email does not exist in our database.

      <br/>

      If this action was performed by you, please use the email address that
      you have connected with your microPublication account.
    </p>

    <p>
      You can find out more about microPublication 
      <a href="https://micropublication.org">here</a> or contact us at 
      contact@micropublication.org.
    </p>
  `

  const data = {
    content,
    subject: 'Account access attempted',
    to: email,
  }

  sendEmail(data)
}

/* 
  Sends email to editors when a reviewer has responded to an invitation
*/
const reviewerInvitationResponse = async context => {
  const { action, versionId } = context

  if (action !== 'accept' && action !== 'reject')
    throw new Error(`
    Reviewer Invitation Response: Invalid action ${action} provided
    `)

  const version = await getVersionById(versionId)
  const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
  const editorEmails = await getEmailsByUserIds(editorIds)
  const currentUser = await getUserById(context.userId)

  const invitationText = action === 'accept' ? 'accepted' : 'rejected'

  const content = `
    <p>
      User ${currentUser.username} has ${invitationText} your invitation
      to review article "${formatManuscriptTitle(version.title)}"
    </p>
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: `Reviewer invitation ${invitationText}`,
    to: editorEmails,
  }

  sendEmail(data)
}

/* 
  Send email to reviewer when they are invited to review an article
*/
const reviewerInvited = async context => {
  const { reviewerId, versionId } = context
  const version = await getVersionById(versionId)
  const reviewer = await getUserById(reviewerId)
  const identity = await Identity.query().findOne({
    isDefault: true,
    userId: reviewerId,
  })
  const sendTo = identity.email
  const name = await reviewer.displayName

  const secondPart = reviewer.agreedTc
    ? dashboardLink
    : `
    <p>
      <em>microPublication Biology</em> publishes single experimental findings, with the goal of rapid dissemination to the 
      community through a citable article and seamless incorporation into research databases. You can learn more about the 
      microPublication project at <a href="https://www.micropublication.org">micropublication.org</a>.  
    </p>

    <p>
      As <em>microPublication Biology</em> publishes single experiment findings, review of the manuscript will only 
      require a few minutes of your time. The review criteria is simple:
      <ul>
        <li>
          Are results technically sound and do they adhere to reporting guidelines and community standards?
        </li>
        <li>
          Do the results, and related information (e.g. statistical analysis), support the conclusions drawn?
        </li>
        <li>
          Are the experiments sufficiently explained/referenced so that the findings can be reproduced by other researchers?
        </li>
        <li>
          Is the microPublication presented in a logical progression, in standard English, and with appropriate nomenclature?
        </li>
      </ul>
      You can find more information in the Guidelines for reviewers <a href="https://www.micropublication.org/about/for-reviewers/">here</a>.
    </p>
 
    <p>
      To review the article, click on this link to <a href="${baseUrl}/signup">sign up</a> <strong>with the email address ${identity.email}</strong> to create an account.
    </p>
    `

  const content = `
    <p>
      Dear ${name},
    </p>
    
    <p>
      We invite you to review the article "${formatManuscriptTitle(
        version.title,
      )}" for <em>microPublication Biology</em>.<br />
      You have been chosen as a reviewer with expertise in the relevant research area either by the Editorial group or 
      recommended by a colleague.
    </p>

    ${secondPart}

    <p>
      <strong>We will be most appreciative if you could reply within a week, our aim is to get these data to the community in a 
      timely fashion.</strong> If we do not hear from you in a week, you will receive a follow up email. Your invitation will be 
      rescinded shortly afterwards if there is still no response.
    </p>

    <p>
      Should you have any questions, please do not hesitate to contact us at 
      <a href="mailto:editors@micropublication.org">editors@micropublication.org</a>.
    </p>
    
    <p>
      Thank you in advance for your time, and we look forward to hearing from you.
    </p>

    <p>
      microPublication Editorial Team
    </p>
  `

  const data = {
    content,
    subject: 'Invitation to review',
    to: sendTo,
  }

  sendEmail(data)
}

const reviewerUninvited = async context => {
  const { reviewerId, versionId } = context
  const version = await getVersionById(versionId)
  const identity = await Identity.query().findOne({
    isDefault: true,
    userId: reviewerId,
  })
  const sendTo = identity.email

  const content = `
    <p>
      We have invited another reviewer for the article "${formatManuscriptTitle(
        version.title,
      )}". Your link to 
      this article will no longer show up on your dashboard in the microPublication portal. Please let us know if you have any 
      questions or concerns.
    </p>
    <p>The microPublication Team</p>
  `

  const data = {
    content,
    subject: 'Invitation rescinded',
    to: sendTo,
  }

  sendEmail(data)
}

/* 
  Send email to editors when a review is submitted
*/
const reviewSubmitted = async context => {
  const { reviewId, userId } = context
  const review = await getReviewById(reviewId)
  const version = await getVersionById(review.articleVersionId)
  const reviewer = await getUserById(userId)
  const reviewerEmail = await getEmailsByUserIds([userId])
  const reviewerName = await reviewer.displayName

  const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
  const editorEmails = await getEmailsByUserIds(editorIds)

  const content = `
    <p>
      User ${reviewer.username} just submitted a review for article 
      "${formatManuscriptTitle(version.title)}"!
    </p>
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: 'Review submitted',
    to: editorEmails,
  }

  sendEmail(data)

  const reviewDate = new Date(review.updated)

  const reviewerContent = `
    <p>
      Dear ${reviewerName},
    </p>
    <p>
      Thank you for your ${reviewDate.toDateString()} review of “${formatManuscriptTitle(
    version.title,
  )}”. We appreciate your time and effort.
    </p>
    <p>
      microPublication Editorial Team
    </p>
  `

  const reviewerData = {
    content: reviewerContent,
    subject: 'Review submitted',
    to: reviewerEmail,
  }

  sendEmail(reviewerData)
}

/* 
  Sends email to assigned editors, when the author submits a revision
*/
const revisionSubmitted = async context => {
  const { version } = context

  const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
  const editorEmails = await getEmailsByUserIds(editorIds)

  const content = `
    <p>
      A revision for manuscript ${formatManuscriptTitle(version.title)}
      has been submitted.
    </p>
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: 'Revision submitted',
    to: editorEmails,
  }

  sendEmail(data)
}

/* 
  Sends email to editors when the science officer changes the approval status
  of an article
*/
const scienceOfficerApprovalStatusChange = async context => {
  const version = await getVersionById(context.versionId)

  const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
  const editorEmails = await getEmailsByUserIds(editorIds)

  const content = `
    <p>
      The science officer has changed the approval status of article 
      ${formatManuscriptTitle(version.title)}.
    </p>
    ${getArticleLink(version.manuscriptId)}
  `
  const data = {
    content,
    subject: 'Approval status change',
    to: editorEmails,
  }

  sendEmail(data)
}

/*
  Sends email to remindreviewer that accepted invitation but didn't leave review
*/
const remindReviewer = async context => {
  const { userId, isAccepted, versionId } = context

  const user = await getUserById(userId)
  const name = await user.displayName
  const version = await getVersionById(versionId)
  let content, emails, subject

  if (!isAccepted) {
    const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
    emails = await getEmailsByUserIds(editorIds)

    subject = 'Reviewer re-invited'
    content = `
      <p>Reviewer ${name} has not accepted the review invitation for '${formatManuscriptTitle(
      version.title,
    )}' after 5 days. The invite notification was resent.</p>
    `
  } else {
    emails = await getEmailsByUserIds([userId])

    subject = 'Reminder- review due'
    content = `
      <p>Dear ${name},</p>
      <p>Thank you for agreeing to review the manuscript '${formatManuscriptTitle(
        version.title,
      )}'. This is a friendly reminder that your review is due. We look forward to receiving your review soon.</p>
      <p>Best wishes,<br />
      The microPublication Editorial Team</p>
      ${getArticleLink(version.manuscriptId)}
    `
  }

  const data = {
    content,
    subject,
    to: emails,
  }

  sendEmail(data)
}

const uninviteReviewer = async context => {
  const { userId, isAccepted, versionId } = context

  const user = await getUserById(userId)
  const name = await user.displayName
  const version = await getVersionById(versionId)
  const editorIds = await getAssignedOrAllEditorIds(version.manuscriptId)
  const emails = await getEmailsByUserIds(editorIds)

  const acceptedMessage = isAccepted
    ? 'accepted the invitation to review but did not submit a review for 7 days'
    : 'did not accept the invitation to review for 7 days'

  const content = `
    <p>Reviewer ${name} ${acceptedMessage}. They should be un-invited from '${formatManuscriptTitle(
    version.title,
  )}'.</p>
    ${getArticleLink(version.manuscriptId)}
  `

  const data = {
    content,
    subject: 'Un-invite reviewer',
    to: emails,
  }

  sendEmail(data)
}

const editorReport = async context => {
  const { accepted, published, rejected, submitted, inTheWorks } = context
  const editorEmails = await getEditorEmails()
  const content = `
    <p>The report counts the number of active articles over the past week.</p>
    <ul>
    <li>Published (${published.length}): <ul><li>${published.join(
    '</li><li>',
  )}</li></ul></li>
    <li>Accepted (${accepted.length}): <ul><li>${accepted.join(
    '</li><li>',
  )}</li></ul></li>
    <li>Rejected (${rejected.length}): <ul><li>${rejected.join(
    '</li><li>',
  )}</li></ul></li>
    <li>Submitted (${submitted.length}): <ul><li>${submitted.join(
    '</li><li>',
  )}</li></ul></li>
    <li>In the works (${inTheWorks.length}): <ul><li>${inTheWorks.join(
    '</li><li>',
  )}</li></ul></li>
    </ul>
  `

  const data = {
    content,
    subject: 'Weekly portal report',
    to: editorEmails,
  }

  sendEmail(data)
}

const mapper = {
  articleAccepted,
  articleDeclined,
  articleProof,
  articlePublish,
  articleRejected,
  articleRevision,
  chat,
  curationSubmitted,
  currentlyWith,
  dataTypeSelected,
  fullSubmission,
  identityVerification,
  initialSubmission,
  passwordUpdate,
  reinviteReviewer,
  remindReviewer,
  requestResetPassword,
  requestResetPasswordEmailNotFound,
  reviewerInvitationResponse,
  reviewerInvited,
  reviewerUninvited,
  reviewSubmitted,
  revisionSubmitted,
  scienceOfficerApprovalStatusChange,
  uninviteReviewer,
  editorReport,
}

const email = async (type, context) => {
  if (!mapper[type])
    throw new Error(`${type} is not a valid email notification type`)

  await mapper[type](context)
}

module.exports = email
