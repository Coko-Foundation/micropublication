/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'

import {
  getGlobalTeams,
  getTeamsForArticle,
  updateAssignedScienceOfficer,
} from './pieces'

const mapper = {
  getGlobalTeams,
  getTeams: props => getTeamsForArticle(props),
  updateAssignedScienceOfficer,
}

const getAllScienceOfficers = globalTeams =>
  globalTeams &&
  globalTeams.find(t => t.role === 'scienceOfficers').members.map(m => m.user)

const getScienceOfficerTeamForArticle = teamsForArticle =>
  teamsForArticle && teamsForArticle.find(t => t.role === 'scienceOfficer')

const getScienceOfficer = team => {
  if (!team) return null
  if (team.members.length > 0) return team.members[0].user
  return undefined
}

const getAuthorTeam = teamsForArticle =>
  teamsForArticle && teamsForArticle.find(t => t.role === 'author')

const mapProps = args => {
  const { teamsForArticle } = args.getTeams.data
  const { globalTeams } = args.getGlobalTeams.data

  const scienceOfficerTeamForArticle = getScienceOfficerTeamForArticle(
    teamsForArticle,
  )

  const allScienceOfficerIds =
    globalTeams && getAllScienceOfficers(globalTeams).map(so => so.id)

  const scienceOfficer = getScienceOfficer(scienceOfficerTeamForArticle)

  const authorTeam = getAuthorTeam(teamsForArticle)
  const authorIds = authorTeam && authorTeam.members.map(m => m.user.id)

  return {
    allScienceOfficers: getAllScienceOfficers(globalTeams),
    authorIds,
    loading: args.getGlobalTeams.loading || args.getTeams.loading,
    scienceOfficer:
      scienceOfficer &&
      allScienceOfficerIds &&
      allScienceOfficerIds.includes(scienceOfficer.id)
        ? scienceOfficer
        : null,
    updateAssignedScienceOfficer:
      args.updateAssignedScienceOfficer.updateAssignedScienceOfficer,
  }
}

const Composed = adopt(mapper, mapProps)

const ComposedAssignScienceOfficer = props => {
  const { render, ...otherProps } = props

  return (
    <Composed {...otherProps}>
      {mappedProps => render({ ...mappedProps, ...otherProps })}
    </Composed>
  )
}

export default ComposedAssignScienceOfficer
