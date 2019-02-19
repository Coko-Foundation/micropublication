import React from 'react'

import ArticlePreview from './ArticlePreview'
import { Modal, ModalHeader } from '../../ui'

import { formValuesToData } from '../formElements/helpers'

const Header = <ModalHeader text="article preview" />

const ArticlePreviewModal = props => {
  const { values, ...rest } = props

  return (
    <Modal headerComponent={Header} size="large" {...rest}>
      <ArticlePreview article={formValuesToData(values)} livePreview />
    </Modal>
  )
}

export default ArticlePreviewModal
