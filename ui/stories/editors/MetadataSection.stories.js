import React, { useState } from 'react'

import MetadataSection from '../../src/editors/MetadataSection'

export const Base = () => {
  const [values, setValues] = useState({
    doi: '743748923748239477238947923',
  })

  const update = vals => {
    setValues(vals)
    return Promise.resolve()
  }

  return (
    <MetadataSection
      categories={values.categories}
      dbReferenceId={values.dbReferenceId}
      doi={values.doi}
      pmcId={values.pmcId}
      pmId={values.pmId}
      species={values.species}
      submissionTypes={values.submissionTypes}
      updateMetadata={update}
    />
  )
}

export default {
  component: MetadataSection,
  title: 'Editors/Metadata Section',
}
