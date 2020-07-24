import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

const SplitScreen = styled.div`
  align-items: stretch;
  display: flex;
  flex-direction: column;
  height: 700px;

  > div {
    border: ${th('borderWidth')} ${th('borderStyle')}
      ${th('colorBackgroundHue')};
    border-radius: ${th('borderRadius')};
    overflow-y: auto;
    padding: ${th('gridUnit')};
  }

  > div:first-child {
    height: ${props => props.splitOn}%;
  }

  > div:last-child {
    height: calc(100% - ${props => props.splitOn}%);
  }
`

const HorizontalSplit = props => {
  const { className, top, bottom, splitOn } = props

  return (
    <SplitScreen className={className} splitOn={splitOn}>
      <div>{top}</div>
      <div>{bottom}</div>
    </SplitScreen>
  )
}

HorizontalSplit.propTypes = {
  /** Component to render on the top */
  top: PropTypes.node.isRequired,
  /** Component to render on the bottom */
  bottom: PropTypes.node.isRequired,
  /** Percentage of width to split on */
  splitOn: PropTypes.number,
}

HorizontalSplit.defaultProps = {
  splitOn: 50,
}

export default HorizontalSplit
