import React from 'react'
import { internet } from 'faker'

import Username from '../../src/userProfile/Username'

export const Base = () => (
  <Username
    /* eslint-disable-next-line no-console */
    update={vals => console.log('update!', vals)}
    username={internet.userName()}
  />
)

export default {
  component: Username,
  title: 'User Profile/Username',
}
