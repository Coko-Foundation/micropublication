/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { Action, ActionGroup } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import AssignEditor from '../dashboard/AssignEditor'
import AssignScienceOfficer from '../dashboard/AssignScienceOfficer'
import SectionItemWithStatus from './SectionItemWithStatus'

const Wrapper = styled.div`
  margin-bottom: ${th('gridUnit')};
`

const EditorToolRow = styled.div`
  display: flex;
`

const ActionsWrapper = styled.div`
  flex-shrink: 0;
`

const Separator = styled.span`
  width: calc(${th('gridUnit')} * 2);
`

const Actions = ({ articleId }) => (
  <ActionsWrapper>
    <ActionGroup>
      <Action
        data-test-id={`go-to-article-link-${articleId}`}
        to={`/article/${articleId}`}
      >
        Go to Article
      </Action>
    </ActionGroup>
  </ActionsWrapper>
)

const EditorSectionItem = props => {
  const { id: articleId } = props
  const ActionsComponent = <Actions articleId={articleId} />

  return (
    <Wrapper>
      <SectionItemWithStatus actionsComponent={ActionsComponent} {...props} />

      <EditorToolRow>
        <AssignEditor articleId={articleId} />
        <Separator />
        <AssignScienceOfficer articleId={articleId} />
      </EditorToolRow>
    </Wrapper>
  )
}

export default EditorSectionItem
