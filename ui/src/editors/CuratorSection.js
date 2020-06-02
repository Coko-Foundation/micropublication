import React from 'react'
import PropTypes from 'prop-types'

import Review from './Review'

const CuratorSection = props => {
  const {
    content,
    curatorId,
    curatorName,
    onClickChat,
    openAcknowledgement,
    pending,
    recommendation,
    showChat,
  } = props

  if (!curatorName) return 'No curator is currently assigned to this manuscript'

  return (
    <Review
      content={content}
      onClickChat={onClickChat}
      openAcknowledgement={openAcknowledgement}
      pending={pending}
      recommendation={recommendation}
      reviewerId={curatorId}
      reviewerName={curatorName}
      showChat={showChat}
      showRequestToSeeRevision={false}
    />
  )
}

CuratorSection.propTypes = {
  /** Curator review text content */
  content: PropTypes.string,
  /** Curator's user id */
  curatorId: PropTypes.string.isRequired,
  /** Curator's display name */
  curatorName: PropTypes.string.isRequired,
  /** Function to run on clicking the chat button */
  onClickChat: PropTypes.func,
  /** Whether the curator wanted open acknowledgement of their feedback */
  openAcknowledgement: PropTypes.bool,
  /** Whether the review has been submitted or not */
  pending: PropTypes.bool,
  /** Curator review recommendation */
  recommendation: PropTypes.oneOf(['accept', 'reject', 'revise']),
  /** Whether to show the chat button */
  showChat: PropTypes.bool,
}

CuratorSection.defaultProps = {
  content: null,
  onClickChat: null,
  openAcknowledgement: false,
  pending: true,
  recommendation: null,
  showChat: false,
}

export default CuratorSection
