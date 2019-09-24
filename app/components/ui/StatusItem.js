/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import { getCurrentStatus } from '../../helpers/status'

const StatusLabel = styled.span`
  align-self: center;
  color: ${props => {
    if (props.decision) {
      const { accepted, rejected, revise } = props.decision
      if (accepted) return th('colorSuccess')
      if (rejected) return th('colorError')
      if (revise) return th('colorWarning')
    }

    return th('colorFurniture')
  }};
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  text-transform: uppercase;
`

const StatusItem = props => {
  const { articleId, label, status } = props

  if (status) {
    const statusLabel = getCurrentStatus(status)
    return (
      <StatusLabel
        data-test-id={`status-item-${articleId}`}
        decision={status.decision}
      >
        {statusLabel}
      </StatusLabel>
    )
  }
  return <StatusLabel>{label}</StatusLabel>
}

export default StatusItem
