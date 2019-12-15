/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { Action } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import { Accordion, ReviewersNumbers, ReviewsPreview } from './index'
import { withCurrentUser } from '../../userContext'

const StyledAction = styled(Action)`
  line-height: unset;
`

const ContentWrapper = styled.div`
  margin-left: calc(${th('gridUnit')} * 3);

  > div:first-child {
    margin-top: calc(${th('gridUnit')} * 2);
  }

  > div:not(:last-child) {
    margin-bottom: calc(${th('gridUnit')} * 2);
  }
`

const ReviewerInfo = props => {
  const {
    articleId,
    currentUser,
    requestReviewerAttention,
    reviewerCounts,
    reviews,
    showReviewerAssignmentLink,
  } = props

  const isEditor = currentUser.auth.isGlobalEditor

  return (
    <Accordion data-id="yaw" label="Reviews">
      <ContentWrapper>
        {isEditor && showReviewerAssignmentLink && (
          <div>
            <StyledAction to={`/assign-reviewers/${articleId}`}>
              Go to Reviewer Assignment Page
            </StyledAction>
          </div>
        )}

        <ReviewersNumbers data={reviewerCounts} />
        <ReviewsPreview
          manuscriptId={articleId}
          requestReviewerAttention={requestReviewerAttention}
          reviews={reviews}
        />
      </ContentWrapper>
    </Accordion>
  )
}

export default withCurrentUser(ReviewerInfo)
