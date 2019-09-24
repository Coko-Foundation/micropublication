/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import DashboardItemDate from './DashboardItemDate'
import StatusItem from './StatusItem'
import SectionItem from './SectionItem'

const StatusRowWrapper = styled.div`
  display: flex;
  margin-bottom: calc(${th('gridUnit')});
`

const StatusRow = props => {
  const { articleId, status, updated } = props

  return (
    <StatusRowWrapper>
      <StatusItem articleId={articleId} status={status} />
      {updated && <DashboardItemDate label="Last updated" value={updated} />}
    </StatusRowWrapper>
  )
}

const SectionItemWithStatus = props => {
  const { actionsComponent, id: articleId, status, title, updated } = props

  return (
    <React.Fragment>
      <StatusRow articleId={articleId} status={status} updated={updated} />
      <SectionItem rightComponent={actionsComponent} title={title} />
    </React.Fragment>
  )
}

export default SectionItemWithStatus
