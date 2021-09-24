const config = require('config')
const mrkdwn = require('html-to-mrkdwn')

const { WebClient } = require('@slack/web-api')

const logger = require('@pubsweet/logger')

const {
  CuratorReview,
  Identity,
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

const formatManuscriptTitle = str => mrkdwn(str).text

const getArticleUrl = articleId => `${baseUrl}/article/${articleId}`
const getArticleLink = articleId => `
  <p>
    <a href="${getArticleUrl(articleId)}">
      View it on the microPublication platform.
    </a>
  </p>
`

const getAuthors = async versionId => {
  const authorTeam = await Team.query()
    .findOne({
      objectId: versionId,
      role: 'author',
    })
    .eager('users')

  return authorTeam.users // .map(u => u.id)
}

const getCurrentUser = async context => {
  const { userId } = context
  return User.findById(userId)
}

const getReviewById = async reviewId =>
  Review.query()
    .findById(reviewId)
    .throwIfNotFound()

const getVersionById = async id =>
  ManuscriptVersion.query()
    .findById(id)
    .throwIfNotFound()

const getLastSubmittedVersion = async manuscriptId =>
  ManuscriptVersion.query()
    .where({
      manuscriptId,
      submitted: true,
    })
    .orderBy('created', 'desc')
    .first()

const getUserById = async userId => User.findById(userId)

const stripHTML = html => html.replace(/<[^>]+>/g, '')

// Channel name contains the submitting author's last name and the first word of the title
const getChannelName = async versionId => {
  // const authors = await getAuthors(versionId)
  // const authorNames = authors.map(a => a.surname).join('_')

  const version = await getVersionById(versionId)
  const title = stripHTML(version.title)
  const titleBeginning = title
    .split(' ')[0]
    .replace('.', '')
    .replace(':', '')
    .replace('/', '_')

  const { manuscriptId, authors } = version
  const uuid = manuscriptId.substring(0, 8)
  const authorNames = authors
    .filter(a => a.submittingAuthor)
    .map(a => a.lastName.replace(' ', '_').trim())
    .join('_')
  const channelName = `upub_${authorNames}_${titleBeginning}_${uuid}`
  return channelName.toLowerCase()
}

const web = new WebClient(config.get('slack.apiKey'))

const sendMessage = async (versionId, data) => {
  const channelName = await getChannelName(versionId)
  const payload = mrkdwn(data)
  payload.channel = `#${channelName}`

  try {
    await web.chat.postMessage(payload)
  } catch (error) {
    const errorMessage = {
      channel: '#portal-messages',
      text: `A problem occurred sending a message to channel ${channelName}. Message was: ${payload.text}`,
    }
    await web.chat.postMessage(errorMessage)
    logger.error(error)
    // logger.error('Error sending message to slack: ' + error.data)
  }
}

const toRegularText = text =>
  text
    // insert a space before all caps
    .replace(/([A-Z])/g, ' $1')
    // uppercase the first character
    .replace(/^./, str => str.toUpperCase())

/* End Helpers */

/* 
  Indicate article was accepted
*/
const articleAccepted = async context => {
  const { version } = context

  const authors = await getAuthors(version.id)
  const authorNames = authors
    .map(a => `${a.givenNames} ${a.surname}`)
    .join(', ')

  const content = `
    <p>
     Accepted. 
    </p>
    <p>
      Descision letter sent to ${authorNames}:
    </p>
    <p>
      ${version.decisionLetter}
    </p>
  `

  sendMessage(version.id, content)
}

const articleProof = async context => {
  const { version } = context

  /*
  const authors = await getAuthors(version.id)

  const authorNames = await Promise.all(
    authors.map(a => `${a.givenNames} ${a.surname}`),
  )

  const pdfUrl = config.get('pdfUrl')
  const proofLink = `${pdfUrl}https://portal.micropublication.org/api/export/${version.manuscriptId}/print`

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

  sendMessage(version.id, version.decisionLetter)
}

const articlePublish = async context => {
  const { version } = context
  sendMessage(version.id, 'Published')
}

/* 
  Indicate article was rejected
*/
const articleRejected = async context => {
  const { version } = context

  /*
  const authors = await getAuthors(version.id)
  const authorNames = authors
    .map(a => `${a.givenNames} ${a.surname}`)
    .join(', ')

  const content = `
   <p>
    Rejected.
   </p>
   <p>
     Descision letter sent to ${authorNames}:
   </p>
   <p>
     ${version.decisionLetter}
   </p>
 `
 */
  sendMessage(version.id, version.decisionLetter)
}

/* 
  Indicate revision is requested from author
*/
const articleRevision = async context => {
  const { version } = context

  /*
  const authors = await getAuthors(version.id)
  const authorNames = authors
    .map(a => `${a.givenNames} ${a.surname}`)
    .join(', ')

  const content = `
   <p>
    Revision requested.
   </p>
   <p>
     Descision letter sent to ${authorNames}:
   </p>
   <p>
     ${version.decisionLetter}
   </p>
 `
 */

  sendMessage(version.id, version.decisionLetter)
}

/* 
  Send the chat message
*/
const chat = async context => {
  const { messageContent, userId, manuscriptId } = context

  const version = await getLastSubmittedVersion(manuscriptId)
  const user = await getUserById(userId)
  const name = await user.displayName

  const content = `
    <p>
      User ${name} sent the following chat message:
    </p>
    <p>
      ${messageContent}
    </p>
  `
  sendMessage(version.id, content)
}

const curationSubmitted = async context => {
  const { reviewId } = context

  const review = await CuratorReview.query().findById(reviewId)

  const { curatorId, manuscriptVersionId, content } = review
  const curator = await getUserById(curatorId)
  const curatorName = await curator.displayName

  const message = `<p>Curator ${curatorName} submitted assessment:</p> ${content}`

  sendMessage(manuscriptVersionId, message)
}

/*
  Notify that email was sent to user when the "Send to science officer / editor" is clicked
*/
const currentlyWith = async context => {
  const { currentlyWithId, manuscriptId } = context

  const version = await getLastSubmittedVersion(manuscriptId)
  const user = await getUserById(currentlyWithId)
  const userName = await user.displayName
  const currentUser = await getCurrentUser(context)
  const name = await currentUser.displayName

  const content = `
    Message sent to ${userName} that ${name} requested their attention.
  `

  sendMessage(version.id, content)
}

/* 
  Notify that a data type has been selected
*/
const dataTypeSelected = async context => {
  const { manuscript } = context

  const version = await getLastSubmittedVersion(manuscript.id)

  const content = `
    <p>
      Datatype set to ${toRegularText(manuscript.dataType)}
    </p>
  `

  sendMessage(version.id, content)
}

/* 
  Notify that data type form was submitted (if applicable)
*/
const fullSubmission = async context => {
  const { version } = context

  const content = `
    <p>
      Full submission (if it was other than no datatype this would mean the data form was submitted.)
    </p>
  `

  sendMessage(version.id, content)
}

/* 
  New article submitted. Create the channel, set the topic, purpose and invite users
*/
const initialSubmission = async context => {
  const { version, userId } = context
  const currentUser = await getUserById(userId)
  const name = await currentUser.displayName
  const channelName = await getChannelName(version.id)
  const users = config.get('slack.users')
  const title = formatManuscriptTitle(version.title)

  try {
    const channelResponse = await web.conversations.create({
      name: channelName,
      validate: false,
    })

    await web.conversations.setTopic({
      channel: channelResponse.channel.id,
      topic: formatManuscriptTitle(title),
    })

    await web.conversations.setPurpose({
      channel: channelResponse.channel.id,
      purpose: formatManuscriptTitle(title),
    })

    await web.conversations.invite({
      channel: channelResponse.channel.id,
      users: users.join(','),
    })
  } catch (error) {
    logger.error(error)
    const payload = {
      channel: '#portal-messages',
      text: `A problem occured creating a new channel for ${title}`,
    }
    await web.chat.postMessage(payload)
    // logger.error('Error creating new channel during initial submission: ' + error.data)
  }

  const content = `
    <p>  
    User ${name} just submitted article "${formatManuscriptTitle(
    version.title,
  )}".
    </p>
    ${getArticleLink(version.manuscriptId)}
  `

  sendMessage(version.id, content)
}

/* 
  Notify reviewer was reinvited
*/
const reinviteReviewer = async context => {
  const { reviewerId, manuscriptId } = context
  const version = await getLastSubmittedVersion(manuscriptId)

  const userToNotify = await getUserById(reviewerId)
  //  const userToNotifyIdentity = await Identity.query().findOne({
  //    isDefault: true,
  //    userId: userToNotify.id,
  //  })

  const name = await userToNotify.displayName

  const content = `
    <p>
      Reviewer ${name} reinvited
    </p>
  `

  sendMessage(version.id, content)
}

/*
  Reviewer responded to an invitation
*/
const reviewerInvitationResponse = async context => {
  const { action, userId, versionId } = context

  if (action !== 'accept' && action !== 'reject')
    throw new Error(`
      Reviewer Invitation Response: Invalid action ${action} provided
    `)

  const currentUser = await getUserById(userId)
  const name = await currentUser.displayName

  const invitationText = action === 'accept' ? 'accepted' : 'rejected'

  const content = `
    <p>
      Reviewer ${name} has ${invitationText} the invitation.
    </p>
  `

  sendMessage(versionId, content)
}

/*
  Reviewer invite
*/
const reviewerInvited = async context => {
  const { reviewerId, versionId } = context
  const version = await getVersionById(versionId)
  const reviewer = await getUserById(reviewerId)
  const identity = await Identity.query().findOne({
    isDefault: true,
    userId: reviewerId,
  })
  const name = await reviewer.displayName

  const secondPart = reviewer.agreedTc
    ? dashboardLink
    : `
    <p>
      <em>microPublication Biology</em> publishes single experimental findings, with the goal of rapid dissemination of 
      experimentally sound results to the community, through a citable article and seamless incorporation into 
      research databases. You can learn more about the microPublication project at <a href="https://www.micropublication.org">micropublication.org</a>.  
    </p>

    <p>
      As <em>microPublication Biology</em> publishes single experimental findings, review of the manuscript will only 
      require a few minutes of your time. The review criteria is simple:
      <ul>
        <li>
          Are results technically sound and adhere to reporting guidelines and community standards?
        </li>
        <li>
          Do those results, and related information (e.g. statistical analysis) support the conclusions drawn?
        </li>
        <li>
          Are the experiments sufficiently explained/referenced so that the findings can be reproduced by other researchers?
        </li>
        <li>
          Is the microPublication presented in a logical progression, in standard English and with appropriate nomenclature?
        </li>
      </ul>
      You can find more information in the Guidelines for reviewers <a href="https://www.micropublication.org/about/for-reviewers/">here</a>.
    </p>
 
    <p>
      To review the article, click on this link to <a href="${baseUrl}/signup">sign up</a> <strong>with the email address ${identity.email}</strong> to create an account.
    </p>
    `

  const message = `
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
      <a href="mailto:contact@micropublication.org">contact@micropublication.org</a>.
    </p>
    
    <p>
      Thank you in advance for your time, and we look forward to hearing from you.
    </p>

    <p>
      microPublication Editorial Team
    </p>
  `

  const content = `
    <p>
      Invitation to review sent to ${name}:
    </p>
      ${message}
  `

  sendMessage(versionId, content)
}

/* 
  Review submitted
*/
const reviewSubmitted = async context => {
  const { reviewId, userId } = context

  const review = await getReviewById(reviewId)
  const reviewer = await getUserById(userId)
  const name = await reviewer.displayName

  const content = `
    <p>Reviewer ${name} submitted review:</p>
    ${review.content}
  `

  sendMessage(review.articleVersionId, content)
}

/* 
  Revision submitted
*/
const revisionSubmitted = async context => {
  const { version } = context

  const content = `
    <p>Revision submitted</p>
  `

  sendMessage(version.id, content)
}

/* 
  SO changed the approval status
*/
const scienceOfficerApprovalStatusChange = async context => {
  const { versionId } = context

  const content = `
    <p>Science officer changed the approval status.</p>
  `

  sendMessage(versionId, content)
}

const remindReviewer = async context => {
  const { userId, isAccepted, versionId } = context

  const user = await getUserById(userId)
  const name = await user.displayName

  const content = isAccepted
    ? `Reviewer ${name} did not write a review 3 days after accepting the invitation. A reminder email was sent.`
    : `Reviewer ${name} has not accepted the invitation after 5 days. The invitation email was resent.`

  sendMessage(versionId, content)
}

const uninviteReviewer = async context => {
  const { userId, isAccepted, versionId } = context

  const user = await getUserById(userId)
  const name = await user.displayName

  const acceptedMessage = isAccepted
    ? 'did not write a review 7 days after accepting the invitation'
    : 'has not accepted the invitation after 7 days'

  const content = `
    Reviewer ${name} ${acceptedMessage}. They should be uninvited.
  `

  sendMessage(versionId, content)
}

const mapper = {
  articleAccepted,
  articleProof,
  articlePublish,
  articleRejected,
  articleRevision,
  chat,
  curationSubmitted,
  currentlyWith,
  dataTypeSelected,
  fullSubmission,
  initialSubmission,
  reinviteReviewer,
  remindReviewer,
  reviewerInvitationResponse,
  reviewerInvited,
  reviewSubmitted,
  revisionSubmitted,
  scienceOfficerApprovalStatusChange,
  uninviteReviewer,
}

const slack = async (type, context) => {
  if (!mapper[type])
    throw new Error(`${type} is not a valid slack notification type`)

  await mapper[type](context)
}

module.exports = slack
