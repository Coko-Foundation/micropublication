import React from 'react'
// import { MemoryRouter } from 'react-router-dom'

import { lorem, system } from 'faker'

import ExtendedData from '../../src/preview/ExtendedData'

import ImageFile from './_sampleFiles/sample.png'

const files = [
  {
    name: system.fileName(),
    url: ImageFile,
    description: lorem.sentence(),
    resourceType: 'Image',
  },
]

export const Base = () => <ExtendedData files={files} />

export default {
  component: ExtendedData,
  title: 'Preview/Extended Data',
}
