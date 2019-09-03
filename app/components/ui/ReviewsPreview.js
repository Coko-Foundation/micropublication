/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { Button, List } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import { PanelSectionHeader, PanelTextEditor, RecommendationDot } from './index'

const Message = styled.div`
  color: ${th('colorTextPlaceholder')};
  margin-top: calc(${th('gridUnit')} * 2);
`

const Editor = styled(PanelTextEditor)`
  div[contenteditable] {
    border: 0;
  }
`

const ReviewHeadWrapper = styled.div`
  border-bottom: ${th('borderWidth')} ${th('borderStyle')} ${th('colorBorder')};
  display: flex;
  margin-bottom: ${th('gridUnit')};
`

const ReviewWrapper = styled.div`
  /* margin: ${th('gridUnit')} 0 calc(${th('gridUnit')} * 2) 0; */
  margin-bottom: calc(${th('gridUnit')} * 2);
`

const Pending = styled.div`
  align-self: flex-end;
  color: ${th('colorPrimary')};
  font-size: ${th('fontSizeBaseSmall')};
  font-style: italic;
  line-height: ${th('lineHeightBaseSmall')};
  margin-left: auto; /* pull right */
`

const Review = props => {
  const {
    articleVersionId,
    content,
    requestReviewerAttention,
    recommendation,
    reviewer,
    status,
  } = props

  const pingReviewer = () => {
    const data = {
      variables: {
        input: {
          manuscriptId: articleVersionId,
          reviewerId: reviewer.id,
        },
      },
    }

    requestReviewerAttention(data)
  }

  return (
    <ReviewWrapper>
      <ReviewHeadWrapper>
        <RecommendationDot
          recommendation={status.pending ? null : recommendation}
        />

        {reviewer.username}

        {status.pending && <Pending>pending</Pending>}
      </ReviewHeadWrapper>

      {!status.pending && <Editor readOnly value={content} />}

      <Button onClick={pingReviewer} primary>
        Request {reviewer.username}
        &#39;s attention
      </Button>
    </ReviewWrapper>
  )
}

const Reviews = props => {
  const { requestReviewerAttention, reviews } = props

  return (
    <div>
      <PanelSectionHeader>Reviewer feedback</PanelSectionHeader>

      {(!reviews || reviews.length === 0) && (
        <Message>No invited reviewers yet for this article</Message>
      )}

      {reviews &&
        reviews.length > 0 && (
          <List
            component={Review}
            items={reviews}
            requestReviewerAttention={requestReviewerAttention}
          />
        )}
    </div>
  )
}

export default Reviews
