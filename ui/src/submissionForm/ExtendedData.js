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

const DataFile = props => {
  const {
    dataFile,
    error,
    name,
    handleRemoveFile,
    handleChange,
    readOnly,
    setFieldValue,
  } = props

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

  const selectedResourceType = dataFile.resourceType
    ? { value: dataFile.resourceType, label: dataFile.resourceType }
    : null

  const setResourceType = value => {
    setFieldValue(`${name}.resourceType`, value.value)
  }

  return (
    <div key={dataFile.url}>
      <div>{dataFile.name}</div>
      {error && <Error>{error}</Error>}
      <FieldWrapper>
        <StyledField
          handleChange={handleChange}
          name={`${name}.description`}
          placeholder="File description"
          value={dataFile.description}
        />
        <Select
          name={`${name}.resourceType`}
          onChange={setResourceType}
          options={resourceTypes}
          placeholder="Select Resource Type..."
          value={selectedResourceType}
        />
        {!readOnly && (
          <IconButton
            icon="minus_circle"
            onClick={handleRemoveFile}
            title="Remove file"
          >
            <Icon>minus_circle</Icon>
          </IconButton>
        )}
      </FieldWrapper>
    </div>
  )
}

const ExtendedData = props => {
  const {
    label,
    error,
    handleChange,
    readOnly,
    required,
    setFieldValue,
    upload,
    values,
  } = props

  const { extendedData } = values

  const handleDrop = fileList => {
    if (fileList.length > 0) {
      fileList.forEach(file =>
        upload(file).then(res => {
          const newFile = {
            description: '',
            name: file.name,
            resourceType: '',
            url: res.data.upload.url,
          }
          extendedData.push(newFile)
          setFieldValue('extendedData', extendedData)
        }),
      )
    }
  }

  const handleRemoveFile = url => {
    const newFiles = extendedData.filter(val => val.url !== url)
    setFieldValue('extendedData', newFiles)
  }

  return (
    <Wrapper>
      {label && (
        <>
          <Label>
            {label} {required && ' *'}
            <p>
              Please only include extended data if the files are strictly
              necessary to interpret the results presented in the main text.
            </p>
          </Label>
        </>
      )}

      <StyledDropzone onDrop={handleDrop}>
        <p>Drag some files here, or click to select files</p>
      </StyledDropzone>
      {extendedData.map((file, index) => {
        const removeFile = () => handleRemoveFile(file.url)

        const fileError =
          error &&
          error[index] &&
          (error[index].description || error[index].resourceType)

        return (
          <DataFile
            dataFile={file}
            error={fileError}
            handleChange={handleChange}
            handleRemoveFile={removeFile}
            name={`extendedData[${index}]`}
            readOnly={readOnly}
            setFieldValue={setFieldValue}
          />
        )
      })}
    </Wrapper>
  )
}

DataFile.propTypes = {
  dataFile: PropTypes.shape({
    description: PropTypes.string,
    name: PropTypes.string,
    resourceType: PropTypes.string,
    url: PropTypes.string,
  }),
  error: PropTypes.string,
  name: PropTypes.string,
  handleChange: PropTypes.func,
  handleRemoveFile: PropTypes.func,
  readOnly: PropTypes.bool,
  setFieldValue: PropTypes.func,
}

DataFile.defaultProps = {
  dataFile: null,
  error: null,
  handleChange: null,
  handleRemoveFile: null,
  name: null,
  readOnly: false,
  setFieldValue: PropTypes.func,
}

ExtendedData.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  handleChange: PropTypes.func,
  readOnly: PropTypes.bool,
  required: PropTypes.bool,
  setFieldValue: PropTypes.func,
  upload: PropTypes.func,
  values: PropTypes.shape({ extendedData: PropTypes.array }),
}

ExtendedData.defaultProps = {
  handleChange: null,
  label: null,
  error: null,
  readOnly: false,
  required: false,
  setFieldValue: null,
  upload: null,
  values: null,
}

export default ExtendedData
