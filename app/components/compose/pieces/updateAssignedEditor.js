/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'
import { GET_TEAMS_FOR_ARTICLE } from './getTeamsForArticle'

const UPDATE_ASSIGNED_EDITOR = gql`
  mutation UpdateAssignedEditor($input: UpdateAssignedInput!) {
    updateAssignedEditor(input: $input)
  }
`

const UpdateAssignedEditorMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_TEAMS_FOR_ARTICLE,
      variables: { id: articleId },
    },
  ]

  return (
    <Mutation mutation={UPDATE_ASSIGNED_EDITOR} refetchQueries={refetchQueries}>
      {(updateAssignedEditor, updateAssignedEditorResponse) =>
        render({ updateAssignedEditor, updateAssignedEditorResponse })
      }
    </Mutation>
  )
}

export default UpdateAssignedEditorMutation
