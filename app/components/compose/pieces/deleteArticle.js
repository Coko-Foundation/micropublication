/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'

import { DASHBOARD_MANUSCRIPTS } from './dashboardManuscripts'
import { withCurrentUser } from '../../../userContext'

const DELETE_ARTICLE = gql`
  mutation DeleteArticle($id: ID!) {
    deleteManuscript(id: $id)
  }
`

const DeleteArticleMutation = props => {
  const { currentUser, render } = props

  const refetch = [
    {
      query: DASHBOARD_MANUSCRIPTS,
      variables: { reviewerId: currentUser.id },
    },
  ]

  return (
    <Mutation mutation={DELETE_ARTICLE} refetchQueries={refetch}>
      {(deleteArticle, deleteArticleResponse) =>
        render({ deleteArticle, deleteArticleResponse })
      }
    </Mutation>
  )
}

// TODO -- withCurrentUser not needed
export default withCurrentUser(DeleteArticleMutation)
