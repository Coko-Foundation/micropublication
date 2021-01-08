import React from 'react'
import PropTypes from 'prop-types'
import { Link as RouterLink } from 'react-router-dom'

import Label from './Label'

const ExtendedData = props => {
  const { files } = props

  return (
    <>
      <Label value="Extended Data" />
      {files.map(file => (
        <p>
          <RouterLink to={file.name}>
            {`${file.name} (${file.resourceType}): ${file.description}`}
          </RouterLink>
        </p>
      ))}
    </>
  )
}

ExtendedData.propTypes = {
  files: PropTypes.arrayOf(PropTypes.object),
}

ExtendedData.defaultProps = {
  files: [],
}

export default ExtendedData
