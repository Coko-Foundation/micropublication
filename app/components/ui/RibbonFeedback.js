/* eslint-disable react/prop-types */

import React, { Fragment, useState } from 'react'

import Ribbon from './Ribbon'

let timer // keep global timer to reset timeout without issues

const RibbonFeedback = props => {
  const { successMessage, errorMessage, children, timeout, ...rest } = props

  const [showRibbon, setShowRibbon] = useState(false)
  const [successStatus, setSuccessStatus] = useState(null)

  const notifyRibbon = success => {
    clearTimeout(timer)

    setShowRibbon(true)
    setSuccessStatus(success)

    timer = setTimeout(() => {
      setShowRibbon(false)
      setSuccessStatus(null)
    }, timeout || 4000)
  }

  const getMessage = () => {
    if (!showRibbon) return null
    if (successStatus === true) return successMessage
    if (successMessage === false) return errorMessage
    return null
  }

  return (
    <Fragment>
      <Ribbon
        message={getMessage()}
        status={successStatus ? 'success' : 'error'}
        {...rest}
      />

      {children(notifyRibbon)}
    </Fragment>
  )
}

export default RibbonFeedback
