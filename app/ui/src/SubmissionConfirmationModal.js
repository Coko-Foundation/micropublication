import React from 'react'

import Modal from './Modal'
import ModalHeader from './ModalHeader'
import ModalFooterWarning from './ModalFooterWarning'

const Header = <ModalHeader text="confirm your submission" />
const Footer = <ModalFooterWarning />

const SubmissionConfirmationModal = props => {
  const { ...rest } = props

  return (
    <Modal
      footerComponent={Footer}
      headerComponent={Header}
      size="small"
      {...rest}
    >
      You are submitting your article, it will not be editable until after
      editorial review. Are you ready to submit?
    </Modal>
  )
}

export default SubmissionConfirmationModal
