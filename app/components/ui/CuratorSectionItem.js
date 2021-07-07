/* eslint-disable react/prop-types */

import React, { useContext } from 'react'
import styled from 'styled-components'

import { Action, ActionGroup } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import CurrentUserContext from '../../userContext'
import SectionItem from './SectionItem'

const Wrapper = styled.div`
  border-bottom: ${th('borderWidth')} ${th('borderStyle')}
    ${th('colorFurniture')};
  /* margin-bottom: ${th('gridUnit')}; */
  padding: 4px 0;
`

const CuratorSectionItem = props => {
  const { id: articleId, curatedReviews, isAccepted, title } = props
  const { currentUser } = useContext(CurrentUserContext)

  let curatorStatus = 'Initial Assessment Needed'
  const userAssessments = curatedReviews.filter(
    r => r.curator.id === currentUser.id,
  )

  if (userAssessments.length > 0) {
    curatorStatus = 'Initial Assessment Sent'
    if (isAccepted) {
      curatorStatus = 'Ready for Curation'
      if (userAssessments.length > 1) {
        curatorStatus = 'Curated'
      }
    }
  }

  const CuratorLink = (
    <ActionGroup>
      <Action to={`/article/${articleId}`}>{curatorStatus}</Action>
    </ActionGroup>
  )

  return (
    <Wrapper>
      <SectionItem rightComponent={CuratorLink} title={title} />
    </Wrapper>
  )
}

export default CuratorSectionItem
