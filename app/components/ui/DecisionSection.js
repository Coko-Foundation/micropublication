/* eslint-disable react/prop-types */

import React from 'react'
import styled, { withTheme } from 'styled-components'

import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import { Radio } from '../formElements'
import { DecisionForm } from '../form'
import { Accordion, PanelTextEditor as Editor } from './index'

const makeOptions = (theme, approved) => [
  {
    color: approved ? theme.colorSuccess : theme.colorTextPlaceholder,
    disabled: !approved,
    label: 'Accept and send proofs',
    value: 'accept',
  },
  {
    color: theme.colorWarning,
    label: 'Revise',
    value: 'revise',
  },
  {
    color: theme.colorError,
    label: 'Reject',
    value: 'reject',
  },
  {
    color: theme.colorPrimary,
    label: 'Publish',
    value: 'publish',
  },
]

const FormWrapper = styled.div`
  cursor: default;
  margin-bottom: calc(${th('gridUnit')} * 2);
  margin-left: calc(${th('gridUnit')} * 3);
`

const Message = styled.div`
  color: ${th('colorPrimary')};
  text-transform: uppercase;
`

const RadioWrapper = styled.div`
  margin-top: calc(${th('gridUnit')} * 2);
`

const DecisionSection = props => {
  const { approvedByScienceOfficer, data, theme, ...otherProps } = props

  const decisionExists = !!data.decision
  const approved = approvedByScienceOfficer
  const options = makeOptions(theme, approved)

  return (
    <Accordion label="Decision" startExpanded={decisionExists}>
      <FormWrapper>
        <DecisionForm
          data={data}
          key={`decision-form-version-${data.id}`}
          {...otherProps}
        >
          {formProps => {
            const { errors, values } = formProps

            return (
              <React.Fragment>
                {decisionExists && <Message>Decision submitted</Message>}

                <RadioWrapper>
                  <Radio
                    error={errors.decision}
                    inline
                    label="Decision"
                    name="decision"
                    options={options}
                    readOnly={decisionExists}
                    {...formProps}
                  />
                </RadioWrapper>

                <Editor
                  error={errors.decisionLetter}
                  key={decisionExists}
                  label="Decision letter"
                  name="decisionLetter"
                  placeholder="Make some comments to the author"
                  readOnly={decisionExists}
                  value={values.decisionLetter}
                  {...formProps}
                />

                {!decisionExists && (
                  <Button primary type="submit">
                    Send to Author
                  </Button>
                )}
              </React.Fragment>
            )
          }}
        </DecisionForm>
      </FormWrapper>
    </Accordion>
  )
}

export default withTheme(DecisionSection)
