import React from 'react'
import PropTypes from 'prop-types'
import { useQuery, useMutation } from '@apollo/react-hooks'
import { last } from 'lodash'

import { FULL_PREVIEW, SEND_CHAT } from '../../graphql'
import { Loader } from '../../../ui'
import { ArticlePreview } from '../../components/ui'
import { transformChatMessages } from '../_helpers/common'
<<<<<<< HEAD
<<<<<<< HEAD
import { exportManuscriptToPDF } from '../../fetch/exportManuscript'
=======
import { exportManuscriptToPrint } from '../../fetch/exportManuscript'
>>>>>>> be6d98b... feat(preview): add print preview button
=======
import { exportManuscriptToPrint } from '../../fetch/exportManuscript'
>>>>>>> 0307771... feat(preview): add print preview button

const PreviewPage = props => {
  const { isAuthor, isEditor, manuscriptId } = props

  const { data, loading } = useQuery(FULL_PREVIEW, {
    variables: { id: manuscriptId },
  })

  const [sendChatMessage] = useMutation(SEND_CHAT, {
    refetchQueries: [
      {
        query: FULL_PREVIEW,
        variables: { id: manuscriptId },
      },
    ],
  })

  let previewData, authorChatThread, authorChatMessages, sendChatMessageFn

  if (data && data.manuscript) {
    previewData = last(data.manuscript.versions)

    authorChatThread = data.manuscript.chatThreads.find(
      thread => thread.chatType === 'author',
    )

    authorChatMessages =
      authorChatThread && transformChatMessages(authorChatThread.messages)

    sendChatMessageFn = content =>
      sendChatMessage({
        variables: {
          input: {
            chatThreadId: authorChatThread.id,
            content,
          },
        },
      })
  }

  if (loading) return <Loader />

  // JUST SUBMITTED

  return (
    <ArticlePreview
      article={previewData}
      authorChatMessages={authorChatMessages}
<<<<<<< HEAD
<<<<<<< HEAD
      exportManuscript={exportManuscriptToPDF}
=======
      exportManuscript={exportManuscriptToPrint}
>>>>>>> be6d98b... feat(preview): add print preview button
=======
      exportManuscript={exportManuscriptToPrint}
>>>>>>> 0307771... feat(preview): add print preview button
      isAuthor={isAuthor}
      isEditor={isEditor}
      manuscriptId={manuscriptId}
      // previousVersion
      sendAuthorChatMessage={sendChatMessageFn}
      showAdditionalData
      showHeader
    />
  )
}

PreviewPage.propTypes = {
  isAuthor: PropTypes.bool.isRequired,
  isEditor: PropTypes.bool.isRequired,
  manuscriptId: PropTypes.string.isRequired,
}

export default PreviewPage
