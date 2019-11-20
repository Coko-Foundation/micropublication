/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'
import { withRouter } from 'react-router-dom'
import { get, last } from 'lodash'

import { withCurrentUser } from '../../userContext'

import {
  // queries
  getUserReviewsForArticle,

  // mutations
  submitReview,
} from './pieces'
import { ReviewerPanel } from '../ui'

const mapper = {
  getUserReviewsForArticle,
  submitReview,
}

/* eslint-disable-next-line arrow-body-style */
const mapProps = args => {
  const data = get(args.getUserReviewsForArticle, 'data.manuscript')
  let versions, submitReviewFn

  if (data) {
    /* eslint-disable-next-line prefer-destructuring */
    versions = data.versions.filter(v => v.reviews.length > 0)
    const latestVersion = last(versions)
    const latestReview = last(latestVersion.reviews)

    if (!latestReview.submitted) {
      submitReviewFn = input =>
        args.submitReview.submitReview({
          variables: {
            input,
            reviewId: latestReview.id,
          },
        })
    }
  }

  return {
    loading: args.getUserReviewsForArticle.loading,
    submitReview: submitReviewFn,
    versions,
  }
}

const Composed = adopt(mapper, mapProps)

const ComposedReviewerPanel = props => {
  const { currentUser, match } = props
  const articleId = match.params.id

  return (
    <Composed articleId={articleId}>
      {mappedProps => (
        <ReviewerPanel currentUser={currentUser} {...mappedProps} />
      )}
    </Composed>
  )
}

export default withRouter(withCurrentUser(ComposedReviewerPanel))
