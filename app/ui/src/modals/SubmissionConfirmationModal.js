import React from 'react'

import WarningModal from './WarningModal'

const SubmissionConfirmationModal = props => (
  <WarningModal
    headerText="confirm your submission"
    textSuccess="yes"
    {...props}
  >
    You are submitting your article, it will not be editable until after
    editorial review. Are you ready to submit?
  </WarningModal>
)

export default SubmissionConfirmationModal
