import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import * as yup from 'yup'

import { grid, th } from '../_helpers'
import { Button, Form, Select, TextField } from '../common'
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

const StyledSelect = styled(Select)`
  margin-bottom: ${grid(2)};
`

const Label = styled.label`
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  padding: 10px 10px 0 0;
`

const validations = yup.object().shape({
  doi: yup.string(),
  categories: yup.array().of(yup.string()),
  pmcId: yup.string(),
  pmId: yup.string(),
  speciesOptions: yup.array().of(yup.string()),
  submissionTypes: yup.array().of(yup.string()),
})

const MetadataSection = props => {
  const {
    categories,
    doi,
    finalizeDoi,
    pmcId,
    pmId,
    species,
    submissionTypes,
    updateMetadata,
  } = props

  const [showForm, setShowForm] = useState(false)

  /**
   * Either value list
   */
  const data = [
    {
      label: 'Categories',
      status: 'primary',
      value: categories,
    },
    {
      label: 'DOI',
      status: 'primary',
      value: doi,
    },
    { label: 'PMC ID', status: 'primary', value: pmcId },
    { label: 'PubMed ID', status: 'primary', value: pmId },
    { label: 'Species', status: 'primary', value: species },
    {
      label: 'Submission Types',
      status: 'primary',
      value: submissionTypes,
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

  const handleSubmit = (values, formikBag) => {
    updateMetadata(values).then(() => setShowForm(false))
  }

  const categoryOptions = [
    {
      label: 'Pylogenetic Data',
      value: 'pylogenetic data',
    },
    {
      label: 'Database Updates',
      value: 'database updates',
    },
    {
      label: 'Expression Data',
      value: 'expression data',
    },
    {
      label: 'Genetic Screens',
      value: 'genetic screens',
    },
    {
      label: 'Genotype Data',
      value: 'genotype data',
    },
    {
      label: 'Integrations',
      value: 'integrations',
    },
    {
      label: 'New Methods',
      value: 'new methods',
    },
    {
      label: 'Phenotype Data',
      value: 'phenotype data',
    },
    {
      label: 'Science and Society',
      value: 'science and society',
    },
    {
      label: 'Software',
      value: 'software',
    },
  ]

  const speciesOptions = [
    {
      label: 'Arabidopsis',
      value: 'arabidopsis',
    },
    { label: 'C. elegans', value: 'c. elegans' },
    {
      label: 'Drosophila',
      value: 'drosophila',
    },
    {
      label: 'S. cerevisiae',
      value: 's. cerevisiae',
    },
    {
      label: 'Universal',
      value: 'universal',
    },
    {
      label: 'Xenopus',
      value: 'xenopus',
    },
    {
      label: 'Zebrafish',
      value: 'zebrafish',
    },
  ]

  const submissionTypesOptions = [
    {
      label: 'Commodity Validation',
      value: 'commodity validation',
    },
    {
      label: 'Findings Previously Not Shown',
      value: 'findings previously not shown',
    },
    {
      label: 'Materials and Reagents',
      value: 'materials and reagents',
    },
    {
      label: 'Negative Result',
      value: 'negative result',
    },
    {
      label: 'New Finding',
      value: 'new finding',
    },
    {
      label: 'New Methods',
      value: 'new methods',
    },
    {
      label: 'Replication Successful',
      value: 'replication successful',
    },
    {
      label: 'Software',
      value: 'software',
    },
    {
      label: 'Data Updates',
      value: 'data updates',
    },
    {
      label: 'Corrigendum',
      value: 'corrigendum',
    },
    {
      label: 'Erratum',
      value: 'erratum',
    },
    {
      label: 'Retraction',
      value: 'retraction',
    },
    {
      label: 'Retracted',
      value: 'retracted',
    },
  ]

  const initialValues = {
    doi: doi || '',
    categories: categories || [],
    pmId: pmId || '',
    pmcId: pmcId || '',
    species: species || [],
    submissionTypes: submissionTypes || [],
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

        const currentValues = (items, options) =>
          items
            ? items.map(value => options.find(option => option.value === value))
            : []

        const currentCategoriesValues = currentValues(
          values.categories,
          categoryOptions,
        )

        const currentSpeciesValues = currentValues(
          values.species,
          speciesOptions,
        )

        const currentSubmissionTypesValues = currentValues(
          values.submissionTypes,
          submissionTypesOptions,
        )

        const handleSelect = (type, newValues) => {
          const selectValues = newValues.map(item => item.value)
          setFieldValue(type, selectValues)
        }

        const handleCategories = newValues =>
          handleSelect('categories', newValues)
        const handleSpecies = newValues => handleSelect('species', newValues)
        const handleSubmissionTypes = newValues =>
          handleSelect('submissionTypes', newValues)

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
            <Label>Categories</Label>
            <StyledSelect
              closeMenuOnSelect={false}
              isMulti
              name="categories"
              onBlur={handleBlur}
              onChange={handleCategories}
              options={categoryOptions}
              placeholder="Select Categories"
              value={currentCategoriesValues}
            />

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

            <TextField
              error={errors.pmcId}
              handleBlur={handleBlur}
              handleChange={handleChange}
              label="PMC ID"
              name="pmcId"
              touched={touched}
              value={values.pmcId}
            />

            <TextField
              error={errors.pmId}
              handleBlur={handleBlur}
              handleChange={handleChange}
              label="PubMed ID"
              name="pmId"
              touched={touched}
              value={values.pmId}
            />

            <Label>Species</Label>
            <StyledSelect
              closeMenuOnSelect={false}
              isMulti
              name="species"
              onBlur={handleBlur}
              onChange={handleSpecies}
              options={speciesOptions}
              placeholder="Select Species"
              value={currentSpeciesValues}
            />

            <Label>Submission Types</Label>
            <StyledSelect
              closeMenuOnSelect={false}
              isMulti
              name="submissionTypes"
              onBlur={handleBlur}
              onChange={handleSubmissionTypes}
              options={submissionTypesOptions}
              placeholder="Select Submission Types"
              value={currentSubmissionTypesValues}
            />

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
  categories: PropTypes.arrayOf(PropTypes.string),
  doi: PropTypes.string,
  pmcId: PropTypes.string,
  pmId: PropTypes.string,
  species: PropTypes.arrayOf(PropTypes.string),
  submissionTypes: PropTypes.arrayOf(PropTypes.string),
  finalizeDoi: PropTypes.func.isRequired,
  updateMetadata: PropTypes.func.isRequired,
}

MetadataSection.defaultProps = {
  categories: null,
  doi: null,
  pmcId: null,
  pmId: null,
  species: null,
  submissionTypes: null,
}

export default MetadataSection
