import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import Dropzone from 'react-dropzone'
import { clone } from 'lodash'

import { th } from '@pubsweet/ui-toolkit'
import { IconButton } from '@pubsweet/ui/dist/atoms'

import TextField from '../common/TextField'

const StyledDropzone = styled(Dropzone)`
  border: 1px dashed ${th('colorFurniture')};
  border-radius: 5px;
  display: flex;
  height: calc(${th('gridUnit')} * 12);
  margin-top: ${th('gridUnit')};
  width: 400px;

  p {
    align-self: center;
    color: ${th('colorTextPlaceholder')};
    flex-grow: 1;
    text-align: center;
  }
`

const Wrapper = styled.div`
  margin-bottom: ${th('gridUnit')};
`

const FieldWrapper = styled.div`
  display: flex;
  flex-direction: row;
`

const Error = styled.span`
  color: ${th('colorError')};
  font-size: ${th('fontSizeBaseSmall')};
  padding-left: ${th('gridUnit')};
`

const Label = styled.label`
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
`

const PrimaryDatasets = props => {
  const { label, error, readOnly, required, touched } = props
  const [files, setFiles] = useState([])

  return (
    <Wrapper>
      {label && (
        <>
          <Label>
            {label} {required && ' *'}
          </Label>
          {touched && <Error>{error}</Error>}
        </>
      )}

      <StyledDropzone
        onDrop={acceptedFiles => setFiles([...files, ...acceptedFiles])}
      >
        <p>Drag some files here, or click to select files</p>
      </StyledDropzone>
      {files.map((file, index) => {
        const removeFile = () => {
          const clonedFiles = clone(files)
          clonedFiles.splice(index, 1)
          setFiles(clonedFiles)
        }

        return (
          <div>
            <div>{file.name}</div>
            <FieldWrapper>
              <TextField placeholder="File description" />
              {!readOnly && (
                <IconButton
                  icon="minus_circle"
                  onClick={removeFile}
                  title="Remove file"
                />
              )}
            </FieldWrapper>
          </div>
        )
      })}
    </Wrapper>
  )
}

PrimaryDatasets.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  readOnly: PropTypes.bool,
  required: PropTypes.bool,
  touched: PropTypes.bool,
}

PrimaryDatasets.defaultProps = {
  label: null,
  error: null,
  readOnly: false,
  required: false,
  touched: false,
}

export default PrimaryDatasets
