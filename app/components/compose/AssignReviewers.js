/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'
import { withRouter } from 'react-router-dom'
import { get } from 'lodash'

import {
  addExternalReviewer,
  getArticleReviewers,
  getGlobalTeams,
  getTeamsForArticle,
  getUsers,
  inviteReviewer,
  updateReviewerPool,
} from './pieces'

import { getRegularUsers, getReviewerTeams } from '../../helpers/teams'

/* eslint-disable sort-keys */
const mapper = {
  // queries
  getArticleReviewers: props => getArticleReviewers(props),
  getGlobalTeams,
  getTeamsForArticle: props => getTeamsForArticle(props),
  getUsers,

  // mutations
  addExternalReviewer,
  inviteReviewer,
  updateReviewerPool,
}
/* eslint-enable sort-keys */

// eslint-disable-next-line arrow-body-style
const mapProps = args => {
  // console.log(args)

  const allReviewerTeams = getReviewerTeams(
    get(args.getTeamsForArticle, 'data.teamsForArticle'),
  )

  const getTeam = type =>
    allReviewerTeams && allReviewerTeams.find(t => t.role === type)

  const updateReviewerPoolFn = input =>
    args.updateReviewerPool.updateReviewerPool({
      variables: { input },
    })

  return {
    addExternalReviewer: args.addExternalReviewer.addExternalReviewer,
    inviteReviewer: args.inviteReviewer.inviteReviewer,
    loading:
      args.getArticleReviewers.loading ||
      args.getUsers.loading ||
      args.getGlobalTeams.loading ||
      args.getTeamsForArticle.loading,
    reviewersAcceptedTeam: getTeam('reviewersAccepted'),
    reviewersInvitedTeam: getTeam('reviewersInvited'),
    reviewersRejectedTeam: getTeam('reviewersRejected'),
    reviewersTeam: getTeam('reviewers'),
    suggested: get(
      args.getArticleReviewers.data,
      'manuscript.suggestedReviewer',
    ),
    updateReviewerPool: updateReviewerPoolFn,
    users: getRegularUsers(
      get(args.getUsers, 'data.users'),
      get(args.getGlobalTeams, 'data.globalTeams'),
    ),
  }
}

const Composed = adopt(mapper, mapProps)

const ComposedAssignReviewers = props => {
  const { match, render } = props
  const { id: articleId } = match.params

  return (
    <Composed articleId={articleId}>
      {mappedProps => render({ ...mappedProps, articleId })}
    </Composed>
  )
}

export default withRouter(ComposedAssignReviewers)
