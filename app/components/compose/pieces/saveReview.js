/* eslint-disable react/prop-types */
import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'

const SAVE_REVIEW = gql`
  mutation SaveReview($reviewId: ID!, $input: SubmitReviewInput!) {
    saveReview(reviewId: $reviewId, input: $input)
  }
`

const SaveReviewMutation = props => {
  const { render } = props

  return (
    <Mutation mutation={SAVE_REVIEW}>
      {(saveReview, saveReviewResponse) =>
        render({ saveReview, saveReviewResponse })
      }
    </Mutation>
  )
}

export default SaveReviewMutation
