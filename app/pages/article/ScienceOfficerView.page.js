import React from 'react'
import PropTypes from 'prop-types'
import { useQuery, useMutation } from '@apollo/react-hooks'

import {
  SCIENCE_OFFICER_PANEL,
  SCIENCE_OFFICER_PREVIEW,
  SEND_CHAT,
} from '../../graphql'
import { DateParser, EditorPanel, SyncedTabs } from '../../../ui'

import {
  getManuscriptTeam,
  getReviewerCounts,
  getSubmittingAuthor,
  transformChatMessages,
  transformReviews,
} from '../_helpers/common'

import { ArticlePreview } from '../../components/ui'
<<<<<<< HEAD
import { exportManuscriptToPDF } from '../../fetch/exportManuscript'
=======
import { exportManuscriptToPrint } from '../../fetch/exportManuscript'
>>>>>>> 0307771... feat(preview): add print preview button

/* eslint-disable-next-line react/prop-types */
const Label = ({ created, index }) => (
  <DateParser dateFormat="MM.DD.YY HH:mm" timestamp={new Date(Number(created))}>
    {timestamp => (
      <span>
        {index === 0
          ? `Original: ${timestamp}`
          : `Revision ${index}: ${timestamp}`}
      </span>
    )}
  </DateParser>
)

const ScienceOfficerView = props => {
  const { manuscriptId } = props

  /**
   * Queries & mutations
   */

  const { data: previewData, loading: previewLoading } = useQuery(
    SCIENCE_OFFICER_PREVIEW,
    {
      variables: { id: manuscriptId },
    },
  )

  const { data: panelData, loading: panelLoading } = useQuery(
    SCIENCE_OFFICER_PANEL,
    {
      variables: { id: manuscriptId },
    },
  )

  const [sendChatMutation] = useMutation(SEND_CHAT, {
    refetchQueries: [
      {
        query: SCIENCE_OFFICER_PANEL,
        variables: { id: manuscriptId },
      },
    ],
  })

  /**
   * Left side: preview
   */

  let leftSections

  if (
    previewData &&
    previewData.manuscript &&
    previewData.manuscript.versions
  ) {
    const filteredVersions = previewData.manuscript.versions.filter(
      v =>
        (!v.submitted &&
          previewData.manuscript.isInitiallySubmitted &&
          !previewData.manuscript.isDataTypeSelected) ||
        v.submitted,
    )

    leftSections = filteredVersions.map((version, index) => ({
      key: version.id,
      label: <Label created={version.created} index={index} />,
      content: (
        <ArticlePreview
          article={version}
<<<<<<< HEAD
          exportManuscript={exportManuscriptToPDF}
=======
          exportManuscript={exportManuscriptToPrint}
>>>>>>> 0307771... feat(preview): add print preview button
          manuscriptId={manuscriptId}
          previousVersion={filteredVersions[index - 1]}
          showAdditionalData
          showHeader={false}
        />
      ),
    }))
  }

  /**
   * Right side: science officer panel
   */

  let rightSections

  if (!panelLoading && panelData) {
    const { manuscript } = panelData
    const { chatThreads, dataType, versions } = panelData.manuscript

    const scienceOfficerChat = chatThreads.find(
      t => t.chatType === 'scienceOfficer',
    )

    const scienceOfficerChatMessages = transformChatMessages(
      scienceOfficerChat.messages,
    )

    const sendChat = content =>
      sendChatMutation({
        variables: {
          input: {
            chatThreadId: scienceOfficerChat.id,
            content,
          },
        },
      })

    const filteredVersions = versions.filter(
      v =>
        (!v.submitted &&
          previewData.manuscript.isInitiallySubmitted &&
          !previewData.manuscript.isDataTypeSelected) ||
        v.submitted,
    )

    const {
      editor: assignedEditor,
      scienceOfficer: assignedScienceOfficer,
      sectionEditor: assignedSectionEditor,
    } = getManuscriptTeam(manuscript.teams)

    rightSections = filteredVersions.map((version, index) => {
      const {
        authors,
        created,
        decision,
        decisionLetter,
        id,
        reviews,
        teams,
      } = version

      const latest = index === filteredVersions.length - 1

      const { authorEmail, authorName } = getSubmittingAuthor(authors)
      const reviewerCounts = getReviewerCounts(teams)
      const versionReviews = transformReviews(reviews)

      const editorName = assignedEditor && assignedEditor.displayName
      const sectionEditorName =
        assignedSectionEditor && assignedSectionEditor.displayName
      const scienceOfficerName =
        assignedScienceOfficer && assignedScienceOfficer.displayName

      return {
        key: id,
        label: <Label created={created} index={index} />,
        content: (
          <EditorPanel
            acceptedReviewersCount={reviewerCounts.accepted}
            authorEmail={authorEmail}
            authorName={authorName}
            dataType={dataType}
            decision={decision}
            decisionLetter={decisionLetter}
            decisionSubmitted={!!decision}
            editorName={editorName}
            invitedReviewersCount={reviewerCounts.invited}
            key={version.id}
            rejectedReviewersCount={reviewerCounts.rejected}
            reviews={versionReviews}
            scienceOfficerChatMessages={scienceOfficerChatMessages}
            scienceOfficerName={scienceOfficerName}
            sectionEditorNam={sectionEditorName}
            sendScienceOfficerChatMessage={sendChat}
            showDataType={latest}
            showDecision={!!decision}
            showInfo={latest}
            showReviews
            showScienceOfficerChat={latest}
            // startDataTypeExpanded
            // startDecisionExpanded
            // startChatExpanded
            // startReviewsExpanded
          />
        ),
      }
    })
  }

  /**
   * Render
   */

  return (
    <SyncedTabs
      leftHeader="Article Preview"
      leftLoading={previewLoading}
      leftSections={leftSections}
      rightHeader="Science Officer Panel"
      rightLoading={panelLoading}
      rightSections={rightSections}
    />
  )
}

ScienceOfficerView.propTypes = {
  manuscriptId: PropTypes.string.isRequired,
}

export default ScienceOfficerView
