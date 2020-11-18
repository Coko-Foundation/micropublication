import React, { useState } from 'react'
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
  display: flex;
  flex-direction: row;
`

const PrimaryDatasets = props => {
  const [files, setFiles] = useState([])

  return (
    <div>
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
          <Wrapper>
            {file.name} <TextField placeholder="File description" />
            <IconButton icon="x_square" onClick={removeFile} />
          </Wrapper>
        )
      })}
    </div>
  )
}

export default PrimaryDatasets
