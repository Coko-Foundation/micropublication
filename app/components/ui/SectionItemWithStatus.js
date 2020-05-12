/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import DashboardItemDate from './DashboardItemDate'
import StatusItem from './StatusItem'
import SectionItem from './SectionItem'

const StatusRowWrapper = styled.div`
  display: flex;
  /* margin-bottom: calc(${th('gridUnit')}); */
`

const NameWrapper = styled.div`
  font-size: ${th('fontSizeBaseSmall')};
  margin-left: ${th('gridUnit')};
`

const Label = styled.span`
  color: ${th('colorBorder')};
  margin-right: calc(${th('gridUnit')} / 2);
  text-transform: capitalize;

  &:before {
    /* content: '\\2014'; */
    content: '\\2022';
    /* padding: 0 ${th('gridUnit')}; */
    padding-right: ${th('gridUnit')};
  }

  &:after {
    content: ':';
  }
`

const DashboardName = props => {
  const { name, label } = props

  return (
    name && (
      <NameWrapper>
        <Label>{label}</Label>
        {name}
      </NameWrapper>
    )
  )
}

const StatusRow = props => {
  const { author, displayStatus, editor, sectionEditor, updated } = props

  const authorValue = author ? `${author.firstName} ${author.lastName}` : ''
  const editorValue = editor ? editor.displayName : ''
  const sectionEditorValue = sectionEditor ? sectionEditor.displayName : ''

  return (
    <StatusRowWrapper>
      <StatusItem label={displayStatus} />
      {updated && <DashboardItemDate label="Last updated" value={updated} />}
      {author && <DashboardName label="submitting author" name={authorValue} />}
      {editor && <DashboardName label="main editor" name={editorValue} />}
      {sectionEditor && (
        <DashboardName label="section editor" name={sectionEditorValue} />
      )}
    </StatusRowWrapper>
  )
}

const SectionItemWithStatus = props => {
  const {
    actionsComponent,
    author,
    displayStatus,
    editor,
    sectionEditor,
    title,
    updated,
  } = props

  return (
    <>
      <StatusRow
        author={author}
        displayStatus={displayStatus}
        editor={editor}
        sectionEditor={sectionEditor}
        updated={updated}
      />
      <SectionItem rightComponent={actionsComponent} title={title} />
    </>
  )
}

export default SectionItemWithStatus
