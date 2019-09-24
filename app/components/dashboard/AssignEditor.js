/* eslint-disable react/prop-types */

import React, { Fragment } from 'react'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import ComposedAssignEditor from '../compose/AssignEditor'
import Select from '../ui/Select'

const Label = styled.div`
  align-self: center;
  margin-right: ${th('gridUnit')};
`

const mapUserToSelect = (user, authorIds) =>
  user && {
    isDisabled: authorIds && authorIds.includes(user.id),
    label: user.displayName,
    value: user.id,
  }

const mapUsersToOptions = (users, authorIds) =>
  users && authorIds && users.map(user => mapUserToSelect(user, authorIds))

const AssignEditor = props => {
  const {
    allEditors,
    articleId,
    authorIds,
    editor,
    loading,
    updateAssignedEditor,
  } = props
  if (loading) return null

  const options = mapUsersToOptions(allEditors, authorIds)
  const value = mapUserToSelect(editor)

  const handleChange = newValue => {
    const input = {
      manuscriptId: articleId,
      userId: newValue.value,
    }

    updateAssignedEditor({ variables: { input } })
  }

  return (
    <Fragment>
      <Label>Editor</Label>
      <Select
        isSearchable={false}
        onChange={handleChange}
        options={options}
        value={value}
      />
    </Fragment>
  )
}

const Composed = ({ articleId }) => (
  <ComposedAssignEditor articleId={articleId} render={AssignEditor} />
)

export default Composed
