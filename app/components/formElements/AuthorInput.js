/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'
import { get, has, omit } from 'lodash'

import { Icon as UIIcon, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import { getWBPerson } from '../../fetch/WBApi'
import { onAutocompleteChange, onSuggestionSelected } from './helpers'
import { Credit } from './index'
import AutoComplete from './AutoComplete'
import TextField from './TextField'

const Wrapper = styled.div`
  align-items: flex-end;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  margin-bottom: calc(${th('gridUnit')} * 2);
`

const StyledAutoComplete = styled(AutoComplete)`
  margin-bottom: 0;
  margin-right: ${th('gridUnit')};
`

const StyledTextField = styled(TextField)`
  margin-bottom: 0;
  margin-right: ${th('gridUnit')};
`

const Label = styled.label`
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  padding: 0;
`

const Error = styled.span`
  color: ${th('colorError')};
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  padding-left: ${th('gridUnit')};
`

const Icon = styled(UIIcon)`
  svg {
    stroke: ${th('colorFurniture')};
  }
`

const AffiliationsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: left;
  margin-bottom: ${th('gridUnit')};
`

const AffiliationLine = styled.div`
  display: flex;
  flex-direction: row;
`

const QuestionMark = () => (
  <a
    href="https://casrai.org/credit/"
    rel="noopener noreferrer"
    target="_blank"
    title="What is this?"
  >
    <Icon>help_circle</Icon>
  </a>
)

const IconButton = styled(Button)`
  min-width: calc(${th('gridUnit')} * 6);
`

const AuthorInput = props => {
  const {
    errors,
    handleChange,
    label,
    name,
    readOnly,
    required,
    setFieldTouched,
    setFieldValue,
    touched,
    values,
  } = props

  const authorFirstName = `${name}.firstName`
  const authorLastName = `${name}.lastName`
  const creditName = `${name}.credit`
  const affiliationsName = `${name}.affiliations`

  const affiliations = get(values, affiliationsName)

  const err =
    get(errors, authorFirstName) ||
    get(errors, authorLastName) ||
    get(errors, creditName) ||
    get(errors, affiliationsName)

  const touchedThis = get(touched, name)

  const autoCompleteProps = omit(props, [
    'label',
    'name',
    'value',
    'placeholder',
  ])

  const handleAddAffiliations = () => {
    const { value } = props
    value.affiliations.push('')
    setFieldValue(name, value)
  }

  const handleRemoveAffiliation = i => {
    const affiliationsRemoved = get(values, affiliationsName).filter(
      (_, index) => index !== i,
    )
    setFieldValue(affiliationsName, affiliationsRemoved)
    handleChange(affiliationsName)
  }

  return (
    <div data-test-id={`authorinput-${name}`}>
      {label && (
        <Label>
          {label} {required && ' *'}{' '}
          {touchedThis && err && <Error>{err}</Error>}
        </Label>
      )}

      <Wrapper>
        <StyledAutoComplete
          data-test-id={`authorinput-${authorFirstName}`}
          error={get(errors, authorFirstName)}
          fetchData={getWBPerson}
          hideErrorMessage
          name={authorFirstName}
          onChange={e =>
            onAutocompleteChange(
              e,
              authorFirstName,
              setFieldValue,
              handleChange,
            )
          }
          onSuggestionSelected={onSuggestionSelected}
          placeholder="First name"
          required
          value={get(values, authorFirstName)}
          {...autoCompleteProps}
        />

        <StyledTextField
          data-test-id={`authorinput-${authorLastName}`}
          error={get(errors, authorLastName)}
          hideErrorMessage
          name={authorLastName}
          placeholder="Last name"
          required
          value={get(values, authorLastName)}
          {...autoCompleteProps}
        />
      </Wrapper>

      <Wrapper>
        <Credit
          name={creditName}
          readOnly={readOnly}
          setFieldTouched={setFieldTouched}
          setFieldValue={setFieldValue}
          touched={touchedThis}
          values={get(values, creditName)}
        />

        <QuestionMark />
      </Wrapper>

      <AffiliationsWrapper>
        <Label>Affiliations</Label>
        {affiliations &&
          affiliations.length > 0 &&
          affiliations.map((item, i) => (
            <AffiliationLine>
              <StyledTextField
                name={`${affiliationsName}[${i}]`}
                value={item}
                {...autoCompleteProps}
                error={has(errors, affiliationsName)}
                placeholder="Enter affiliation" // override placeholder
              />
              {affiliations.length > 1 && !readOnly && (
                <IconButton
                  onClick={() => handleRemoveAffiliation(i)}
                  title="Remove affiliation"
                  value={i}
                >
                  <Icon>minus_circle</Icon>
                </IconButton>
              )}
              {i === affiliations.length - 1 && !readOnly && (
                <Button onClick={handleAddAffiliations}>Add Affiliation</Button>
              )}
            </AffiliationLine>
          ))}
      </AffiliationsWrapper>
    </div>
  )
}

export default AuthorInput
