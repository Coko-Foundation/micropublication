import React from 'react'
// import { MemoryRouter } from 'react-router-dom'

import { lorem, system } from 'faker'

import ExtendedData from '../../src/preview/ExtendedData'

import ImageFile from './_sampleFiles/sample.png'
import ImageFile2 from './_sampleFiles/sample2.png'

const files = [
  {
    name: system.fileName(),
    url: ImageFile,
    description: lorem.sentence(),
    resourceType: 'Image',
  },
]

const previousFiles = [
  {
    name: system.fileName(),
    url: ImageFile2,
    description: lorem.sentence(),
    resourceType: 'Image',
  },
]

export const Base = () => <ExtendedData values={files} />

export const WithDiff = () => (
  <ExtendedData
    previousValues={previousFiles}
    showDiff
    showRemoved
    values={files}
  />
)

export default {
  component: ExtendedData,
  title: 'Preview/Extended Data',
}
