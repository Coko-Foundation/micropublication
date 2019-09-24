/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'
import { GET_TEAMS_FOR_ARTICLE } from './getTeamsForArticle'

const UPDATE_ASSIGNED_SCIENCE_OFFICER = gql`
  mutation UpdateAssignedScienceOfficer($input: UpdateAssignedInput!) {
    updateAssignedScienceOfficer(input: $input)
  }
`

const UpdateAssignedScienceOfficerMutation = props => {
  const { articleId, render } = props

  const refetchQueries = [
    {
      query: GET_TEAMS_FOR_ARTICLE,
      variables: { id: articleId },
    },
  ]

  return (
    <Mutation
      mutation={UPDATE_ASSIGNED_SCIENCE_OFFICER}
      refetchQueries={refetchQueries}
    >
      {(updateAssignedScienceOfficer, updateAssignedScienceOfficerResponse) =>
        render({
          updateAssignedScienceOfficer,
          updateAssignedScienceOfficerResponse,
        })
      }
    </Mutation>
  )
}

export default UpdateAssignedScienceOfficerMutation
