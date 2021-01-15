import React from 'react'

import { system } from 'faker'

import Form from '../../../app/components/form/Form'
import ExtendedData from '../../src/submissionForm/ExtendedData'

export const Base = () => {
  const fakeUpload = () => {
    const data = { upload: { url: system.fileName() } }
    return Promise.resolve({ data })
  }

  return (
    <Form initialValues={{ extendedData: [] }}>
      {formProps => {
        const { handleChange, setFieldValue, values } = formProps

        return (
          <ExtendedData
            handleChange={handleChange}
            setFieldValue={setFieldValue}
            upload={fakeUpload}
            values={values}
          />
        )
      }}
    </Form>
  )
}

export default {
  component: ExtendedData,
  title: 'Submission Form/Extended Data',
}
