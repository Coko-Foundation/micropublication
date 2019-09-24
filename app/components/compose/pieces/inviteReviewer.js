/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'

import { GET_TEAMS } from './getTeams'
import { GET_TEAMS_FOR_ARTICLE } from './getTeamsForArticle'

const INVITE_REVIEWER = gql`
  mutation InviteReviewer($input: InviteReviewerInput!) {
    inviteReviewer(input: $input)
  }
`

const InviteReviewerMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_TEAMS,
    },
    {
      query: GET_TEAMS_FOR_ARTICLE,
      variables: { id: articleId },
    },
  ]

  return (
    <Mutation mutation={INVITE_REVIEWER} refetchQueries={refetchQueries}>
      {(inviteReviewer, inviteReviewerResponse) =>
        render({ inviteReviewer, inviteReviewerResponse })
      }
    </Mutation>
  )
}

export default InviteReviewerMutation
