/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'

import { GET_DASHBOARD_ARTICLES } from './getDashboardArticles'
import { GET_TEAMS_FOR_ARTICLE } from './getTeamsForArticle'
import { withCurrentUser } from '../../../userContext'

const ADD_EXTERNAL_REVIEWER = gql`
  mutation AddExternalReviewer($input: AddExternalReviewerInput!) {
    addExternalReviewer(input: $input)
  }
`

const AddExternalReviewerMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_TEAMS_FOR_ARTICLE,
      variables: { id: articleId },
    },
    {
      query: GET_DASHBOARD_ARTICLES,
    },
  ]

  return (
    <Mutation mutation={ADD_EXTERNAL_REVIEWER} refetchQueries={refetchQueries}>
      {(addExternalReviewer, addExternalReviewerResponse) =>
        render({ addExternalReviewer, addExternalReviewerResponse })
      }
    </Mutation>
  )
}

// TO DO -- withCurrentUser not needed
export default withCurrentUser(AddExternalReviewerMutation)
