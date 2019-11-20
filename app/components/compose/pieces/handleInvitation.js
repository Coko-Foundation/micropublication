/* eslint-disable react/prop-types */

import React from 'react'
import { Mutation } from 'react-apollo'
import gql from 'graphql-tag'

import { withCurrentUser } from '../../../userContext'
import { DASHBOARD_MANUSCRIPTS } from './dashboardManuscripts'
import { CURRENT_USER } from '../../Private'

const HANDLE_INVITATION = gql`
  mutation HandleInvitation($action: String!, $articleVersionId: ID!) {
    handleInvitation(action: $action, articleVersionId: $articleVersionId)
  }
`

const HandleInvitationMutation = props => {
  const { currentUser, render } = props

  const refetch = [
    { query: CURRENT_USER },
    {
      query: DASHBOARD_MANUSCRIPTS,
      variables: { reviewerId: currentUser.id, role: 'reviewer' },
    },
  ]

  return (
    <Mutation mutation={HANDLE_INVITATION} refetchQueries={refetch}>
      {(handleInvitation, handleInvitationResponse) =>
        render({ handleInvitation, handleInvitationResponse })
      }
    </Mutation>
  )
}

export default withCurrentUser(HandleInvitationMutation)
