import React from 'react'
import { useQuery } from '@apollo/react-hooks'

import { USER_MANAGER_DATA } from '../graphql'
import { UserManager } from '../../ui'

const UserManagerPage = () => {
  const { data, loading } = useQuery(USER_MANAGER_DATA)

  /**
   * Prepare data for use by the UI
   */
  const users = data && data.users

  return <UserManager loading={loading} users={users} />
}

export default UserManagerPage
