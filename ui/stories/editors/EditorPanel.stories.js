import React, { useState } from 'react'
import { internet, lorem, name, random } from 'faker'
import { range } from 'lodash'

import EditorPanel from '../../src/editors/EditorPanel'

const recommendations = ['accept', 'decline', 'reject', 'revise']

const makeMessages = () =>
  range(4).map(() => ({
    displayName: name.findName(),
    content: lorem.sentences(3),
  }))

const makeReviewers = amount =>
  range(amount).map(() => ({
    id: random.uuid(),
    displayName: name.findName(),
    recommendation: random.arrayElement(recommendations),
  }))

const makeReviews = amount =>
  range(amount).map(() => ({
    askedToSeeRevision: random.boolean(),
    content: lorem.sentences(10),
    openAcknowledgement: random.boolean(),
    pending: false,
    recommendation: random.arrayElement(recommendations),
    reviewerId: random.uuid(),
    reviewerName: name.findName(),
  }))

const authorEmail = internet.exampleEmail()
const authorName = name.findName()
const editorName = name.findName()
const sectionEditorName = name.findName()
const scienceOfficerName = name.findName()

const curatorReview = {
  content: lorem.sentences(10),
  openAcknowledgement: true,
  pending: false,
  recommendation: 'accept',
}

export const Base = () => {
  const initialMessages = makeMessages()

  const [soMessages, setSoMessages] = useState(initialMessages)

  const sendSoMessage = message => {
    setSoMessages(
      soMessages.concat({
        displayName: 'Fake user',
        content: message,
      }),
    )

    return Promise.resolve(true)
  }

  return (
    <EditorPanel
      acceptedReviewersCount={2}
      articleTitle={lorem.words(6)}
      authorEmail={authorEmail}
      authorName={authorName}
      curatorId={random.uuid()}
      curatorName={name.findName()}
      curatorReview={curatorReview}
      // dataType="noDatatype"
      decision={null}
      decisionLetter={null}
      decisionSubmitted={false}
      doi="5734057289703"
      editorName={editorName}
      invitedReviewersCount={2}
      /* eslint-disable-next-line no-console */
      onClickCuratorChat={id => console.log('curator chat', id)}
      /* eslint-disable-next-line no-console */
      onClickReviewerChat={id => console.log('chat', id)}
      /* eslint-disable-next-line no-console */
      onClickReviewerReinvite={id => console.log('reinvite', id)}
      /* eslint-disable-next-line no-console */
      onClickSetDataType={value => console.log('set datatype', value)}
      /* eslint-disable-next-line no-console */
      onClickTeamManager={() => console.log('clicked team manager')}
      rejectedReviewersCount={0}
      reviewersFromPreviousVersions={makeReviewers(3)}
      reviewersPageUrl={null}
      reviews={makeReviews(2)}
      scienceOfficerChatMessages={soMessages}
      scienceOfficerName={scienceOfficerName}
      sectionEditorName={sectionEditorName}
      sendScienceOfficerChatMessage={sendSoMessage}
      showCuratorChat
      showCurators
      showDataType
      showDataTypeSelection
      showDecision
      showInfo
      showManageReviewers
      showMetadata
      showPreviousReviewers
      showReviewersChat
      showReviews
      showScienceOfficerChat
      showTeamManager
      // startChatExpanded
      // startCuratorsExpanded
      startDataTypeExpanded
      // startDecisionExpanded
      // startMetadataExpanded
      // startReviewsExpanded
      /* eslint-disable-next-line no-console */
      submitDecision={values => console.log(values)}
    />
  )
}

export const ScenarioPreviousVersion = () => {
  const initialMessages = makeMessages()

  const [soMessages, setSoMessages] = useState(initialMessages)

  const sendSoMessage = message => {
    setSoMessages(
      soMessages.concat({
        displayName: 'Fake user',
        content: message,
      }),
    )

    return Promise.resolve(true)
  }

  return (
    <EditorPanel
      acceptedReviewersCount={2}
      authorEmail={authorEmail}
      authorName={authorName}
      dataType="noDatatype"
      decision="revise"
      decisionLetter={lorem.sentences(10)}
      decisionSubmitted
      doi="5734057289703"
      editorName={editorName}
      invitedReviewersCount={2}
      /* eslint-disable-next-line no-console */
      onClickReviewerChat={id => console.log('chat', id)}
      /* eslint-disable-next-line no-console */
      onClickReviewerReinvite={id => console.log('reinvite', id)}
      /* eslint-disable-next-line no-console */
      onClickTeamManager={() => console.log('clicked team manager')}
      rejectedReviewersCount={0}
      reviewersFromPreviousVersions={makeReviewers(3)}
      reviewersPageUrl={null}
      reviews={makeReviews(2)}
      scienceOfficerChatMessages={soMessages}
      scienceOfficerName={scienceOfficerName}
      sectionEditorName={sectionEditorName}
      sendScienceOfficerChatMessage={sendSoMessage}
      showDecision
      showReviewersChat
      showReviews
    />
  )
}

export default {
  component: EditorPanel,
  title: 'Editors/Editor Panel',
}
