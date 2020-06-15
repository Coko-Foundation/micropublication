/* eslint-disable react/prop-types */

import React, { Fragment } from 'react'
import styled from 'styled-components'
import * as yup from 'yup'
import { isEmpty } from 'lodash'

import { Button, H5 } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import PageHeader from './PageHeader'
import RibbonFeedback from './RibbonFeedback'
import Loading from '../Loading'
import { TextField } from '../formElements'
import { Form } from '../form'

const Wrapper = styled.div`
  margin: 0 auto;
  /* max-width: 800px; */
  max-width: 1024px;
`

const StyledPageHeader = styled(PageHeader)`
  margin-top: 0;
`

const Separator = styled.div`
  border-bottom: 1px solid ${th('colorFurniture')};
  height: ${th('gridUnit')};
  width: 100%;
`

const SectionWrapper = styled.div`
  margin-bottom: calc(${th('gridUnit')} * 2);
`

const SectionHeader = styled(H5)`
  margin: calc(${th('gridUnit')} * 2) 0;
`

const PersonalInformation = props => {
  const { givenNames, surname, update, orcid } = props

  const initialValues = {
    givenNames,
    orcid,
    surname,
  }

  const validations = yup.object().shape({
    givenNames: yup.string().required('Given names are required'),
    orcid: yup.string().nullable(),
    surname: yup.string().required('Surname is required'),
  })

  return (
    <SectionWrapper>
      <SectionHeader>Personal Information</SectionHeader>
      <RibbonFeedback
        keepSpaceOccupied={false}
        successMessage="Personal Information successfully updated"
      >
        {notifyRibbon => {
          const handleSubmit = (formValues, formkikBag) => {
            update(formValues).then(() => notifyRibbon(true))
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
                  touched,
                  values,
                } = formProps

                const isValid = isEmpty(errors)
                const disabled =
                  (values.givenNames === initialValues.givenNames &&
                    values.surname === initialValues.surname &&
                    values.orcid === initialValues.orcid) ||
                  !isValid

                return (
                  <Fragment>
                    <TextField
                      error={errors.givenNames}
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="Given Names"
                      name="givenNames"
                      touched={touched}
                      value={values.givenNames}
                    />

                    <TextField
                      error={errors.surname}
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="Surname"
                      name="surname"
                      touched={touched}
                      value={values.surname}
                    />

                    <TextField
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="ORCID iD"
                      name="orcid"
                      touched={touched}
                      value={values.orcid}
                    />

                    <Button disabled={disabled} primary type="submit">
                      Update
                    </Button>
                  </Fragment>
                )
              }}
            </Form>
          )
        }}
      </RibbonFeedback>
    </SectionWrapper>
  )
}

const Username = props => {
  const { update, username } = props

  const initialValues = {
    username,
  }

  const validations = yup.object().shape({
    username: yup.string().required('Username is required'),
  })

  return (
    <SectionWrapper>
      <SectionHeader>Username</SectionHeader>
      <RibbonFeedback
        keepSpaceOccupied={false}
        successMessage="Username successfully updated"
      >
        {notifyRibbon => {
          const handleSubmit = (formValues, formikBag) => {
            update(formValues).then(() => notifyRibbon(true))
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
                  touched,
                  values,
                } = formProps

                const isValid = isEmpty(errors)
                const disabled =
                  values.username === initialValues.username || !isValid

                return (
                  <Fragment>
                    <TextField
                      error={errors.username}
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="Username"
                      name="username"
                      touched={touched}
                      value={values.username}
                    />

                    <Button disabled={disabled} primary type="submit">
                      Change username
                    </Button>
                  </Fragment>
                )
              }}
            </Form>
          )
        }}
      </RibbonFeedback>
    </SectionWrapper>
  )
}

const Password = props => {
  const { update } = props

  const initialValues = {
    currentPassword: '',
    newPassword1: '',
    newPassword2: '',
  }

  const validations = yup.object().shape({
    currentPassword: yup.string().required('Current password is required'),
    newPassword1: yup.string().required('New password is required'),
    newPassword2: yup
      .string()
      .required('Please re-enter your new password')
      .test(
        'new-password-match',
        'Passwords do not match',
        /* eslint-disable func-names */
        function(val) {
          return val === this.parent.newPassword1
        },
      ),
  })

  return (
    <SectionWrapper>
      <SectionHeader>Change password</SectionHeader>
      <RibbonFeedback
        errorMessage="Current password is incorrect"
        keepSpaceOccupied={false}
        successMessage="Password successfully updated"
      >
        {notifyRibbon => {
          const handleSubmit = (formValues, formikBag) => {
            const { currentPassword, newPassword1 } = formValues
            const patch = {
              currentPassword,
              newPassword: newPassword1,
            }

            update(patch)
              .then(() => notifyRibbon(true))
              .catch(err => {
                const errorMessage = err.graphQLErrors[0].message
                  .split(':')
                  .pop()
                  .trim()

                const messages = [
                  'Current password is not valid',
                  'New password must be different from current password',
                ]

                let msg = 'Something went wrong!'
                if (messages.includes(errorMessage)) msg = errorMessage

                notifyRibbon(false, msg)
              })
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
                  isValid,
                  touched,
                  values,
                } = formProps

                return (
                  <Fragment>
                    <TextField
                      error={errors.currentPassword}
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="Current password"
                      name="currentPassword"
                      touched={touched}
                      type="password"
                      value={values.currentPassword}
                    />

                    <TextField
                      error={errors.newPassword1}
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="New password"
                      name="newPassword1"
                      touched={touched}
                      type="password"
                      value={values.newPassword1}
                    />

                    <TextField
                      error={errors.newPassword2}
                      handleBlur={handleBlur}
                      handleChange={handleChange}
                      label="Repeat new password"
                      name="newPassword2"
                      touched={touched}
                      type="password"
                      value={values.newPassword2}
                    />

                    <Button disabled={!isValid} primary type="submit">
                      Change password
                    </Button>
                  </Fragment>
                )
              }}
            </Form>
          )
        }}
      </RibbonFeedback>
    </SectionWrapper>
  )
}

const UserProfile = props => {
  const {
    data,
    loading,
    updatePassword,
    updatePersonalInformation,
    updateUsername,
  } = props

  if (loading) return <Loading />
  const { givenNames, surname, username, orcid } = data

  return (
    <Wrapper>
      <StyledPageHeader>User Profile</StyledPageHeader>

      <PersonalInformation
        givenNames={givenNames}
        orcid={orcid}
        surname={surname}
        update={updatePersonalInformation}
      />
      <Separator />

      <Username update={updateUsername} username={username} />
      <Separator />

      <Password update={updatePassword} />
    </Wrapper>
  )
}

export default UserProfile
