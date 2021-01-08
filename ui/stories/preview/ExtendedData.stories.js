import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { internet, lorem, system } from 'faker'

import ExtendedData from '../../src/preview/ExtendedData'

const files = [
  {
    name: system.fileName(),
    url: internet.url(),
    description: lorem.sentence(),
    resourceType: 'Dataset',
  },
]

export const Base = () => <ExtendedData files={files} />

export default {
  component: ExtendedData,
  decorators: [storyFn => <MemoryRouter>{storyFn()}</MemoryRouter>],
  title: 'Preview/Extended Data',
}
