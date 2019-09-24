/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'

import {
  getGlobalTeams,
  getTeamsForArticle,
  updateAssignedEditor,
} from './pieces'

const mapper = {
  getGlobalTeams,
  getTeams: props => getTeamsForArticle(props),
  updateAssignedEditor,
}

const getAllEditors = globalTeams =>
  globalTeams &&
  globalTeams.find(t => t.role === 'editors').members.map(m => m.user)

const getEditorTeamForArticle = teamsForArticle =>
  teamsForArticle && teamsForArticle.find(t => t.role === 'editor')

const getEditor = team => {
  if (!team) return null
  if (team.members.length > 0) return team.members[0].user
  return undefined
}

const getAuthorTeam = teamsForArticle =>
  teamsForArticle && teamsForArticle.find(t => t.role === 'author')

const mapProps = args => {
  const { teamsForArticle } = args.getTeams.data
  const { globalTeams } = args.getGlobalTeams.data

  const editorTeamForArticle = getEditorTeamForArticle(teamsForArticle)

  const allEditorIds = globalTeams && getAllEditors(globalTeams).map(e => e.id)

  const editor = getEditor(editorTeamForArticle)

  const authorTeam = getAuthorTeam(teamsForArticle)
  const authorIds = authorTeam && authorTeam.members.map(m => m.user.id)

  return {
    allEditors: getAllEditors(globalTeams),
    authorIds,
    editor:
      editor && allEditorIds && allEditorIds.includes(editor.id)
        ? editor
        : null,
    loading: args.getGlobalTeams.loading || args.getTeams.loading,
    updateAssignedEditor: args.updateAssignedEditor.updateAssignedEditor,
  }
}

const Composed = adopt(mapper, mapProps)

const ComposedAssignEditor = props => {
  const { render, ...otherProps } = props

  return (
    <Composed {...otherProps}>
      {mappedProps => render({ ...mappedProps, ...otherProps })}
    </Composed>
  )
}

export default ComposedAssignEditor
