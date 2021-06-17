/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'

// import ArticlePreview from '../../../app/components/ui/ArticlePreview'
import Modal from './Modal'
import ModalHeader from './ModalHeader'
import Split from '../split/Split'
import LinkPanel from '../curationTool/LinkPanel'
import Manuscript from '../preview/Manuscript'

const FullHeightSplit = styled(Split)`
  height: 100%;
`

const Header = <ModalHeader text="entity linker" />

const LinkingModal = props => {
  const {
    countLinks,
    deleteLinks,
    exportEntities,
    savedEntities,
    getEntities,
    getKeywordSets,
    linkHTML,
    predictEntities,
    updateEntities,
    values,
    ...rest
  } = props

  if (!values) return null

  const [articleValues, setArticleValues] = useState(values)
  const [newEntity, setNewEntity] = useState(null)

  const linkHTMLForVersion = entities => {
    const newValues = linkHTML(articleValues, entities)
    const entitiesWithCounts = countLinks(newValues, entities)
    setArticleValues(newValues)
    return entitiesWithCounts
  }

  const getEntitiesForVersion = kws => getEntities(articleValues.id, kws)

  const deleteLinksForVersion = entities => {
    let newValues = articleValues
    entities.forEach(e => {
      newValues = deleteLinks(newValues, e)
    })

    setArticleValues(newValues)
  }

  const predictEntitiesForVersion = () => {
    const predictedEntities = predictEntities(articleValues)
    linkHTMLForVersion(predictedEntities)
    return predictedEntities
  }

  const handleSelect = text => {
    setNewEntity(text)
  }

  const preview = (
    <Manuscript
      handleSelect={handleSelect}
      isLinker
      isModal
      showHeader={false}
      version={articleValues}
    />
  )

  const linkPanel = (
    <LinkPanel
      deleteLinks={deleteLinksForVersion}
      exportEntities={exportEntities}
      getEntities={getEntitiesForVersion}
      getKeywordSets={getKeywordSets}
      linkHTML={linkHTMLForVersion}
      newEntity={newEntity}
      predictEntities={predictEntitiesForVersion}
      savedEntities={savedEntities}
      updateEntities={updateEntities}
    />
  )

  return (
    <Modal headerComponent={Header} size="large" {...rest}>
      <FullHeightSplit left={preview} right={linkPanel} splitOn={60} />
    </Modal>
  )
}

export default LinkingModal
