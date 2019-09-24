/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'
import { GET_TEAMS_FOR_ARTICLE } from './getTeamsForArticle'

const UPDATE_REVIEWER_POOL = gql`
  mutation UpdateReviewerPool($input: UpdateReviewerPoolInput!) {
    updateReviewerPool(input: $input)
  }
`

const UpdateReviewerPoolMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_TEAMS_FOR_ARTICLE,
      variables: { id: articleId },
    },
  ]

  return (
    <Mutation mutation={UPDATE_REVIEWER_POOL} refetchQueries={refetchQueries}>
      {(updateReviewerPool, updateReviewerPoolResponse) =>
        render({ updateReviewerPool, updateReviewerPoolResponse })
      }
    </Mutation>
  )
}

export default UpdateReviewerPoolMutation
