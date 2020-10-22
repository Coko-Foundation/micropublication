/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'

import ArticlePreview from '../../../app/components/ui/ArticlePreview'
import Modal from '../../../ui/src/modals/Modal'
import ModalHeader from '../../../ui/src/modals/ModalHeader'
import Split from '../../../ui/src/split/Split'
import LinkPanel from '../../../ui/src/curationTool/LinkPanel'

const FullHeightSplit = styled(Split)`
  height: 100%;
`

const Header = <ModalHeader text="entity linker" />

const LinkingModal = props => {
  const {
    deleteLinks,
    getEntities,
    getKeywordSets,
    linkHTML,
    values,
    ...rest
  } = props

  if (!values) return null

  const [articleValues, setArticleValues] = useState(values)

  const linkHTMLForVersion = entities => {
    const newValues = linkHTML(articleValues, entities)
    setArticleValues(newValues)
  }

  const getEntitiesForVersion = kws => getEntities(articleValues.id, kws)

  const deleteLinksForVersion = entities => {
    let newValues = articleValues
    entities.forEach(e => {
      newValues = deleteLinks(newValues, e)
    })

    setArticleValues(newValues)
  }

  const preview = (
    <ArticlePreview
      article={articleValues}
      // livePreview
      isModal
      showHeader={false}
    />
  )

  const linkPanel = (
    <LinkPanel
      deleteLinks={deleteLinksForVersion}
      getEntities={getEntitiesForVersion}
      getKeywordSets={getKeywordSets}
      linkHTML={linkHTMLForVersion}
    />
  )

  return (
    <Modal headerComponent={Header} size="large" {...rest}>
      <FullHeightSplit left={preview} right={linkPanel} splitOn={60} />
    </Modal>
  )
}

export default LinkingModal
