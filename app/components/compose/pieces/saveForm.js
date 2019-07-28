/* eslint-disable react/prop-types */
import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'

import { GET_ARTICLE } from './getArticle'
import { GET_DASHBOARD_ARTICLES } from './getDashboardArticles'

const SAVE_FORM = gql`
  mutation saveSubmissionForm($input: SaveSubmissionFormInput!) {
    saveSubmissionForm(input: $input)
  }
`

const saveFormMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_ARTICLE,
      variables: { id: articleId },
    },
    {
      query: GET_DASHBOARD_ARTICLES,
    },
  ]

  return (
    <Mutation mutation={SAVE_FORM} refetchQueries={refetchQueries}>
      {(saveForm, saveFromResponse) => render({ saveForm, saveFromResponse })}
    </Mutation>
  )
}

export default saveFormMutation
