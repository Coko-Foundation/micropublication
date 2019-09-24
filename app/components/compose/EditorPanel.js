/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'
import { withRouter } from 'react-router-dom'
import { get } from 'lodash'

import {
  getArticleForEditor,
  getGlobalTeams,
  getReviewsForArticle,
  getTeamsForArticle,
  requestReviewerAttention,
  manuscriptMetadataUpdate,
  updateArticleForEditor,
} from './pieces'

import { sendChatMutation } from '../../graphql'

import { withCurrentUser } from '../../userContext'
import {
  getEditor,
  getReviewersTeamByType,
  getScienceOfficer,
} from '../../helpers/teams'

const mapper = {
  getArticleForEditor: props => getArticleForEditor(props),
  getGlobalTeams,
  getReviewsForArticle: props => getReviewsForArticle(props),
  getTeamsForArticle: props => getTeamsForArticle(props),
  manuscriptMetadataUpdate,
  requestReviewerAttention,
  sendChatMutation,
  updateArticleForEditor,
}

const getAllScienceOfficers = globalTeams =>
  globalTeams &&
  globalTeams.find(t => t.role === 'scienceOfficers').members.map(m => m.user)

const getAllEditors = globalTeams =>
  globalTeams &&
  globalTeams.find(t => t.role === 'editors').members.map(m => m.user)

const mapProps = args => {
  const teams = get(args.getTeamsForArticle, 'data.teamsForArticle')
  const { globalTeams } = args.getGlobalTeams.data

  const getTeamMembers = type =>
    get(getReviewersTeamByType(teams, type), 'members') &&
    get(getReviewersTeamByType(teams, type), 'members').map(m => m.user)

  const reviewersTeam = getTeamMembers('reviewers')
  const invitedReviewers = getTeamMembers('reviewersInvited')
  const acceptedReviewers = getTeamMembers('reviewersAccepted')
  const rejectedReviewers = getTeamMembers('reviewersRejected')

  const allScienceOfficerIds =
    globalTeams && getAllScienceOfficers(globalTeams).map(so => so.id)

  const scienceOfficer = getScienceOfficer(
    args.getTeamsForArticle.data.teamsForArticle,
  )

  const allEditorIds = globalTeams && getAllEditors(globalTeams).map(e => e.id)

  const editor = getEditor(args.getTeamsForArticle.data.teamsForArticle)

  const invitedCount = invitedReviewers && invitedReviewers.length
  const acceptedCount = acceptedReviewers && acceptedReviewers.length
  const rejectedCount = rejectedReviewers && rejectedReviewers.length

  return {
    article: args.getArticleForEditor.data.manuscript,
    editor:
      editor && allEditorIds && allEditorIds.includes(editor.user.id)
        ? editor.user
        : null,
    editorSuggestedReviewers: reviewersTeam,
    loading:
      args.getTeamsForArticle.loading ||
      args.getArticleForEditor.loading ||
      args.getReviewsForArticle.loading,
    requestReviewerAttention:
      args.requestReviewerAttention.requestReviewerAttention,
    reviewerCounts: {
      accepted: acceptedCount,
      invited: invitedCount,
      rejected: rejectedCount,
    },
    reviews: get(args.getReviewsForArticle, 'data.reviewsForArticle'),
    scienceOfficer:
      scienceOfficer &&
      allScienceOfficerIds &&
      allScienceOfficerIds.includes(scienceOfficer.user.id)
        ? scienceOfficer.user
        : null,
    sendChat: args.sendChatMutation.sendChat,
    updateArticle: args.updateArticleForEditor.updateArticle,
    updateMetadata:
      args.manuscriptMetadataUpdate.manuscriptMetadataUpdateMutation,
  }
}

const Composed = adopt(mapper, mapProps)

const ComposedEditorPanel = props => {
  const { currentUser, match, render, ...otherProps } = props
  const { id: articleId } = match.params

  return (
    <Composed articleId={articleId} {...otherProps}>
      {mappedProps => render({ articleId, currentUser, ...mappedProps })}
    </Composed>
  )
}

// TO DO -- delete withRouter and get article id from getArticle

export default withRouter(withCurrentUser(ComposedEditorPanel))
