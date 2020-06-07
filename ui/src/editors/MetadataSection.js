import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import * as yup from 'yup'

import { grid } from '../_helpers'
import { Button, Form, TextField } from '../common'
import ValueList from './ValueList'
import { createDoi } from '../../../app/fetch/DataCiteApi'

const Wrapper = styled.div``

const DoiWrapper = styled.div`
  display: flex;
  flex-direction: row;
`

const MetadataValues = styled(ValueList)`
  margin-bottom: ${grid(2)};
`

const validations = yup.object().shape({
  doi: yup.string().required('DOI cannot be empty'),
})

const MetadataSection = props => {
  const { doi, finalizeDoi, updateMetadata } = props
  const [showForm, setShowForm] = useState(false)

  /**
   * Either value list
   */
  const data = [
    {
      label: 'DOI',
      status: 'primary',
      value: doi,
    },
  ]

  if (!showForm)
    return (
      <Wrapper>
        <MetadataValues data={data} />

        <div>
          <Button onClick={() => setShowForm(true)} primary>
            Edit
          </Button>
        </div>
      </Wrapper>
    )

  /**
   * Or form
   */
  const initialValues = {
    doi: doi || '',
  }

  const handleSubmit = (values, formikBag) => {
    updateMetadata(values).then(() => setShowForm(false))
  }

  return (
    <Form
      initialValues={initialValues}
      onSubmit={handleSubmit}
      validationSchema={validations}
    >
      {formProps => {
        const {
          errors,
          handleBlur,
          handleChange,
          setFieldError,
          setFieldValue,
          setFieldTouched,
          touched,
          values,
        } = formProps

        const generateDoi = async () => {
          await createDoi()
            .then(newDoi => {
              setFieldValue('doi', newDoi)
              values.doi = newDoi
              updateMetadata(values)
            })
            .catch(error => {
              setFieldError('doi', `Generate DOI Failed: ${error}`)
              setFieldTouched('doi', true, false)
            })
        }

        const publishDoi = async () =>
          finalizeDoi()
            .then(() => setShowForm(false))
            .catch(error => {
              setFieldError('doi', `Publish DOI Failed: ${error}`)
              setFieldTouched('doi', true, false)
            })

        return (
          <Wrapper>
            <DoiWrapper>
              <TextField
                error={errors.doi}
                handleBlur={handleBlur}
                handleChange={handleChange}
                label="DOI"
                name="doi"
                touched={touched}
                value={values.doi}
              />
              <Button onClick={() => generateDoi()}>Generate DOI</Button>
              <Button onClick={() => publishDoi()}>Publish DOI</Button>
            </DoiWrapper>

            <Button onClick={() => setShowForm(false)}>Cancel</Button>

            <Button primary type="submit">
              Save
            </Button>
          </Wrapper>
        )
      }}
    </Form>
  )
}

MetadataSection.propTypes = {
  doi: PropTypes.string,
  finalizeDoi: PropTypes.func.isRequired,
  updateMetadata: PropTypes.func.isRequired,
}

MetadataSection.defaultProps = {
  doi: null,
}

export default MetadataSection
