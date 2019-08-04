/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'

import {
  getGlobalTeams,
  getTeamsForArticle,
  updateCurrentlyWith,
  updateTeam,
} from './pieces'

const mapper = {
  getGlobalTeams,
  getTeams: props => getTeamsForArticle(props),
  updateCurrentlyWith,
  updateTeam,
}

const getAllEditors = globalTeams =>
  globalTeams && globalTeams.find(t => t.teamType === 'editors').members

const getEditorTeamForArticle = teamsForArticle =>
  teamsForArticle && teamsForArticle.find(t => t.teamType === 'editor')

const getEditor = team => {
  if (!team) return null
  if (team.members.length > 0) return team.members[0]
  return undefined
}

const getAuthorTeam = teamsForArticle =>
  teamsForArticle && teamsForArticle.find(t => t.teamType === 'author')

const mapProps = args => {
  const { teamsForArticle } = args.getTeams.data

  const editorTeamForArticle = getEditorTeamForArticle(teamsForArticle)

  const allEditorIds = getAllEditors(args.getGlobalTeams.data.globalTeams).map(
    e => e.id,
  )

  const editor = getEditor(editorTeamForArticle)
  // console.log('editor', editorTeamForArticle)

  const authorTeam = getAuthorTeam(teamsForArticle)
  const authorIds = authorTeam && authorTeam.members.map(u => u.id)

  return {
    allEditors: getAllEditors(args.getGlobalTeams.data.globalTeams),
    authorIds,
    editor:
      editor && allEditorIds && allEditorIds.includes(editor.id)
        ? editor
        : null,
    editorTeamId: editorTeamForArticle && editorTeamForArticle.id,
    loading: args.getGlobalTeams.loading || args.getTeams.loading,
    updateCurrentlyWith: args.updateCurrentlyWith.updateCurrentlyWith,
    updateTeam: args.updateTeam.updateTeam,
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
