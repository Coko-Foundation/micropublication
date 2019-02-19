/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { Button } from '@pubsweet/ui'

import ModalFooter from './ModalFooter'

const Wrapper = styled(ModalFooter)`
  display: flex;
  justify-content: flex-end;
`

const ModalFooterWarning = props => {
  const {
    className,
    cancelText = 'Cancel',
    onConfirm,
    onRequestClose,
    proceedText = 'OK',
  } = props

  return (
    <Wrapper className={className}>
      <Button onClick={onRequestClose}>{cancelText}</Button>

      <Button onClick={onConfirm} primary>
        {proceedText}
      </Button>
    </Wrapper>
  )
}

export default ModalFooterWarning
