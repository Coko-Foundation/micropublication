/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'
import { withRouter } from 'react-router-dom'
import { clone, get, last } from 'lodash'

import {
  // queries
  getArticleForEditor,

  // mutations
  // requestReviewerAttention,
  manuscriptMetadataUpdate,
  sendChat,
  setSOApproval,
  submitDecision,
} from './pieces'

import { withCurrentUser } from '../../userContext'

const mapper = {
  getArticleForEditor: props => getArticleForEditor(props),
  manuscriptMetadataUpdate,
  // requestReviewerAttention,
  sendChat,
  setSOApproval,
  submitDecision,
}

const mapProps = args => {
  const data = get(args.getArticleForEditor, 'data.manuscript')

  let editor, scienceOfficer
  let setSOApprovalFn, submitDecisionFn
  let versions

  if (data) {
    const editorTeam = data.teams.find(t => t.role === 'editor')
    editor = editorTeam.members[0] && editorTeam.members[0].user

    const scienceOfficerTeam = data.teams.find(t => t.role === 'scienceOfficer')
    scienceOfficer =
      scienceOfficerTeam.members[0] && scienceOfficerTeam.members[0].user

    const activeVersion = data.versions.find(v => v.active && v.submitted)

    if (activeVersion) {
      setSOApprovalFn = approval =>
        args.setSOApproval.setSOApproval({
          variables: {
            approval,
            manuscriptVersionId: activeVersion.id,
          },
        })

      submitDecisionFn = input =>
        args.submitDecision.submitDecision({
          variables: {
            input,
            manuscriptVersionId: activeVersion.id,
          },
        })
    }

    versions = data.versions.map(v => {
      const version = clone(v)

      const reviewerTeam = version.teams.find(t => t.role === 'reviewer')
      version.editorSuggestedReviewers = reviewerTeam.members

      const invitedReviewers = reviewerTeam.members.filter(
        m => m.status === 'invited',
      )
      const invitedCount = invitedReviewers && invitedReviewers.length

      const acceptedReviewers = reviewerTeam.members.filter(
        m => m.status === 'acceptedInvitation',
      )
      const acceptedCount = acceptedReviewers && acceptedReviewers.length

      const rejectedReviewers = reviewerTeam.members.filter(
        m => m.status === 'rejectedInvitation',
      )
      const rejectedCount = rejectedReviewers && rejectedReviewers.length

      version.reviewerCounts = {
        accepted: acceptedCount,
        invited: invitedCount + acceptedCount + rejectedCount,
        rejected: rejectedCount,
      }

      return version
    })

    versions = versions.filter(v => v.submitted)
    const latest = last(versions)
    latest.latest = true
  }

  return {
    article: data,
    editor,
    loading: args.getArticleForEditor.loading,
    // requestReviewerAttention:
    //   args.requestReviewerAttention.requestReviewerAttention,
    scienceOfficer,
    sendChat: args.sendChat.sendChat,
    setSOApproval: setSOApprovalFn,
    submitDecision: submitDecisionFn,
    updateMetadata:
      args.manuscriptMetadataUpdate.manuscriptMetadataUpdateMutation,
    versions,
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
