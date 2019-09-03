/* eslint-disable react/prop-types */

import React from 'react'
import { Query } from 'react-apollo'
import gql from 'graphql-tag'

const GET_MANUSCRIPT_FOR_REVIEW = gql`
  query GetManuscriptForReviwe($id: ID!) {
    manuscript(id: $id) {
      id
      status {
        version
      }
    }
  }
`

const GetManuscriptForReviewQuery = props => {
  const { articleVersionId, render } = props

  const variables = {
    id: articleVersionId,
  }

  return (
    <Query query={GET_MANUSCRIPT_FOR_REVIEW} variables={variables}>
      {render}
    </Query>
  )
}

export default GetManuscriptForReviewQuery
