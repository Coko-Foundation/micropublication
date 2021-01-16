import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import { Icon } from '../common'
import Label from './Label'

const Line = styled.div`
  display: flex;
  flex-direction: row;
`

const StyledIcon = styled(Icon)`
  svg {
    height: calc(${th('gridUnit')} * 2);
  }
`

const DataFile = props => {
  const { description, name, resourceType, url } = props
  return (
    <>
      <Line>Filename: {name}</Line>
      <Line>Description: {description}</Line>
      <Line>Resource Type: {resourceType}</Line>
      <Line>
        Download:
        <a href={url} rel="noopener noreferrer" target="_blank">
          <StyledIcon>download</StyledIcon>
        </a>
      </Line>
    </>
  )
}

const ExtendedData = props => {
  const { files } = props

  if (!files) return null

  return (
    <>
      <Label value="Extended Data" />
      {files.map(file => (
        <p>
          <DataFile
            description={file.description}
            name={file.name}
            resourceType={file.resourceType}
            url={file.url}
          />
        </p>
      ))}
    </>
  )
}

DataFile.propTypes = {
  description: PropTypes.string,
  name: PropTypes.string,
  resourceType: PropTypes.string,
  url: PropTypes.string,
}

DataFile.defaultProps = {
  description: null,
  name: null,
  resourceType: null,
  url: null,
}

ExtendedData.propTypes = {
  files: PropTypes.arrayOf(PropTypes.object),
}

ExtendedData.defaultProps = {
  files: [],
}

export default ExtendedData
