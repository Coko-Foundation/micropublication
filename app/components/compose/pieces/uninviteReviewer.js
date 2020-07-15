/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from '@apollo/react-components'
import gql from 'graphql-tag'

import { GET_ARTICLE_REVIEWERS } from './getArticleReviewers'

const UNINVITE_REVIEWER = gql`
  mutation UninviteReviewer(
    $manuscriptVersionId: ID!
    $input: InviteReviewerInput!
  ) {
    uninviteReviewer(manuscriptVersionId: $manuscriptVersionId, input: $input) {
      id
    }
  }
`

const UninviteReviewerMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_ARTICLE_REVIEWERS,
      variables: { id: articleId },
    },
  ]

  return (
    <Mutation mutation={UNINVITE_REVIEWER} refetchQueries={refetchQueries}>
      {(uninviteReviewer, uninviteReviewerResponse) =>
        render({ uninviteReviewer, uninviteReviewerResponse })
      }
    </Mutation>
  )
}

export default UninviteReviewerMutation
