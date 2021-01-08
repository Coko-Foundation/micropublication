import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import Dropzone from 'react-dropzone'

import { th } from '@pubsweet/ui-toolkit'

import { Button, Icon, Select, TextField } from '../common'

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
  justify-content: space-between;
  width: 620px;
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

const StyledField = styled(TextField)`
  width: calc(${th('gridUnit')} * 35);
`

const IconButton = styled(Button)`
  min-width: calc(${th('gridUnit')} * 6);
  svg {
    stroke: ${th('colorFurniture')};
  }
`

const ExtendedData = props => {
  const {
    label,
    error,
    handleChange,
    name,
    readOnly,
    required,
    setFieldValue,
    upload,
    values,
  } = props
  // const [files, setFiles] = useState(values || [])
  // const [uploading, setUploading] = useState(false)

  const resourceTypes = [
    { value: 'Dataset', label: 'Dataset' },
    { value: 'Audiovisual', label: 'Audiovisual' },
    { value: 'Collection', label: 'Collection' },
    { value: 'Image', label: 'Image' },
    { value: 'InteractiveResource', label: 'Interactive Resource' },
    { value: 'Model', label: 'Model' },
    { value: 'Software', label: 'Software' },
    { value: 'Sound', label: 'Sound' },
    { value: 'Text', label: 'Text' },
    { value: 'Workflow', label: 'Workflow' },
  ]

  const handleDrop = fileList => {
    if (fileList.length > 0) {
      fileList.forEach(file =>
        upload(file).then(res => {
          const newFile = { name: file.name, url: res.data.upload.url }
          values.push(newFile)
          setFieldValue(name, values)
        }),
      )
    }
  }

  const handleRemoveFile = filename => {
    const newFiles = values.filter(val => val.name !== filename)
    setFieldValue(name, newFiles)
  }

  return (
    <Wrapper>
      {label && (
        <>
          <Label>
            {label} {required && ' *'}
          </Label>
          {error && <Error>{error}</Error>}
        </>
      )}

      <StyledDropzone onDrop={handleDrop}>
        <p>Drag some files here, or click to select files</p>
      </StyledDropzone>
      {values.map((file, index) => {
        const removeFile = () => handleRemoveFile(file.name)

        const handleSetResourceType = resourceType => {
          setFieldValue(`${name}[${index}].resourceType`, resourceType.value)
        }

        const selectedResourceType = file.resourceType
          ? { value: file.resourceType, label: file.resourceType }
          : null

        return (
          <div>
            <div>{file.name}</div>
            <FieldWrapper key={file.url}>
              <StyledField
                handleChange={handleChange}
                name={`${name}[${index}].description`}
                placeholder="File description"
                setFieldValue={setFieldValue}
                value={file.description}
              />
              <Select
                name={`${name}[${index}].resourceType`}
                onChange={handleSetResourceType}
                options={resourceTypes}
                placeholder="Select Resource Type..."
                value={selectedResourceType}
              />
              {!readOnly && (
                <IconButton
                  icon="minus_circle"
                  onClick={removeFile}
                  title="Remove file"
                >
                  <Icon>minus_circle</Icon>
                </IconButton>
              )}
            </FieldWrapper>
          </div>
        )
      })}
    </Wrapper>
  )
}

ExtendedData.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  handleChange: PropTypes.func,
  name: PropTypes.string,
  readOnly: PropTypes.bool,
  required: PropTypes.bool,
  setFieldValue: PropTypes.func,
  upload: PropTypes.func,
  values: PropTypes.arrayOf(PropTypes.object),
}

ExtendedData.defaultProps = {
  handleChange: null,
  label: null,
  error: null,
  name: null,
  readOnly: false,
  required: false,
  setFieldValue: null,
  upload: null,
  values: [],
}

export default ExtendedData
