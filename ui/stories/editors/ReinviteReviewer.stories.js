import React from 'react'
import { name, random } from 'faker'

import ReinviteReviewer from '../../src/editors/ReinviteReviewer'

export const Base = () => (
  <ReinviteReviewer
    displayName={name.findName()}
    id={random.uuid()}
    /* eslint-disable-next-line no-console */
    onClickInvite={id => console.log('invite', id)}
    recommendation={random.arrayElement(['accept', 'reject', 'revise'])}
  />
)

export default {
  component: ReinviteReviewer,
  title: 'Editors/Reinvite Reviewer',
}
