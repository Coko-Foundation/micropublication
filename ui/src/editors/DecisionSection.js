import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled, { css, ThemeContext, withTheme } from 'styled-components'
import * as yup from 'yup'

import { stripHTML } from '../_helpers'
import { Button, Form, PanelTextEditor, Radio, Status } from '../common'

const Wrapper = styled.div``

const Editor = styled(PanelTextEditor)`
  div[contenteditable] {
    ${props =>
      props.readOnly &&
      css`
        border-bottom: 0;
      `};
  }
`

const validations = yup.object().shape({
  decision: yup.string().required('You need to make a decision'),
  decisionLetter: yup
    .string()
    .test(
      'decision-letter-not-empty',
      'You need to write a decision letter',
      val => {
        if (!val) return false
        return stripHTML(val).length > 0
      },
    ),
})

const makeOptions = theme => [
  {
    color: theme.colorSuccess,
    label: 'Accept and send proofs',
    value: 'accept',
  },
  {
    color: theme.colorError,
    label: 'Decline',
    value: 'decline',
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

const DecisionSection = props => {
  const {
    getSavedDecision,
    decision,
    decisionLetter,
    finalizeDoi,
    saveDecision,
    submitDecision,
    submitted,
  } = props

  const theme = useContext(ThemeContext)
  const radioOptions = makeOptions(theme)

  const initialValues = {
    decision: decision || '',
    decisionLetter:
      decisionLetter || (getSavedDecision && getSavedDecision()) || '',
  }

  const handleSubmit = (values, formikBag) => {
    submitDecision({
      decision: values.decision,
      decisionLetter: values.decisionLetter,
    })
    if (values.decision === 'publish') {
      finalizeDoi()
    }
  }

  return (
    <Wrapper>
      <Form
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validationSchema={validations}
      >
        {formProps => {
          const {
            errors,
            setFieldTouched,
            setFieldValue,
            touched,
            values,
          } = formProps

          saveDecision && saveDecision(values.decisionLetter)

          const decisionStatus =
            decision === 'accept' ? 'accept and send proofs' : decision

          return (
            <>
              {submitted && (
                <>
                  <Status status="primary">decision submitted</Status>: &nbsp;
                  <Status status={decision}>{decisionStatus}</Status>
                </>
              )}

              {!submitted && (
                <Radio
                  error={errors.decision}
                  inline
                  label="Decision"
                  name="decision"
                  options={radioOptions}
                  readOnly={submitted}
                  required={!submitted}
                  setFieldValue={setFieldValue}
                  touched={touched}
                  values={values}
                />
              )}

              <Editor
                error={errors.decisionLetter}
                key={submitted}
                label="Decision letter"
                name="decisionLetter"
                placeholder="Make some comments to the author"
                readOnly={submitted}
                required={!submitted}
                setFieldTouched={setFieldTouched}
                setFieldValue={setFieldValue}
                touched={touched}
                value={values.decisionLetter}
              />

              {!submitted && (
                <Button primary type="submit">
                  Send to Author
                </Button>
              )}
            </>
          )
        }}
      </Form>
    </Wrapper>
  )
}

DecisionSection.propTypes = {
  /** Decision made by the editors */
  decision: PropTypes.oneOf(['accept', 'decline', 'reject', 'revise']),
  /** Decision letter text content */
  decisionLetter: PropTypes.string,
  /** Function to publish the DOI metadata at DataCite */
  finalizeDoi: PropTypes.func,
  /** Fetch saved (but not submitted) decision */
  getSavedDecision: PropTypes.func,
  /** Save decision without submitting */
  saveDecision: PropTypes.func,
  /** Submit decision */
  submitDecision: PropTypes.func,
  /** Whether this decision is submitted or not */
  submitted: PropTypes.bool,
}

DecisionSection.defaultProps = {
  decision: null,
  decisionLetter: null,
  finalizeDoi: null,
  getSavedDecision: null,
  saveDecision: null,
  submitDecision: null,
  submitted: false,
}

export default withTheme(DecisionSection)
