/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'

import { clone } from 'lodash'

import ArticlePreview from './ArticlePreview'
import Modal from '../../../ui/src/modals/Modal'
import ModalHeader from '../../../ui/src/modals/ModalHeader'
import Split from '../../../ui/src/split/Split'
import LinkPanel from '../../../ui/src/curationTool/LinkPanel'

import { formValuesToData } from '../formElements/helpers'

const FullHeightSplit = styled(Split)`
  height: 100%;
`

const Header = <ModalHeader text="article preview" />

const ArticlePreviewModal = props => {
  const {
    article,
    getEntities,
    getKeywordSets,
    setFieldValue,
    values,
    ...rest
  } = props
  if (!article && !values) return null

  const [articleValues, setArticleValues] = useState(formValuesToData(values))

  const linkEntity = (doc, entity) => {
    /*
    const italics = doc.getElementsByTagName('i')
    Array.from(italics).forEach(node => {
      const textNode = node.firstChild
      if (!textNode.nodeValue) {
        return
      }
      const start = textNode.nodeValue.indexOf(entity.match)
      if (start !== -1) {
        if (start > 0) {
          const startText = doc.createTextNode(
            textNode.nodeValue.substring(0, start),
          )
          node.appendChild(startText)
        }

        const linkText = doc.createTextNode(entity.match)
        const link = doc.createElement('a')
        link.setAttribute('href', entity.url)
        link.appendChild(linkText)
        node.appendChild(link)

        // if (node.firstChild.nodeValue.length > )
        const endText = doc.createTextNode(
          textNode.nodeValue.substring(start + entity.match.length),
        )
        node.appendChild(endText)
        node.removeChild(textNode)
      }
    })
    */

    const paragraphs = doc.getElementsByTagName('p')
    Array.from(paragraphs).forEach(paragraph => {
      const iter = document.createNodeIterator(paragraph, NodeFilter.SHOW_TEXT)
      let node = iter.nextNode()
      const textNodes = []
      while (node) {
        /*
        const start = textNode.nodeValue.indexOf(entity.match)
        if (start !== -1) {
          if (start > 0) {
            const startText = doc.createTextNode(
              textNode.nodeValue.substring(0, start),
            )
            paragraph.appendChild(startText)
          }

          const linkText = doc.createTextNode(entity.match)
          const link = doc.createElement('a')
          link.setAttribute('href', entity.url)
          link.appendChild(linkText)
          paragraph.appendChild(link)

          // if (node.firstChild.nodeValue.length > )
          const endText = doc.createTextNode(
            textNode.nodeValue.substring(start + entity.match.length),
          )
          paragraph.appendChild(endText)
          // textNode.parentElement.removeChild(textNode)
        }
        */
        textNodes.push(node)
        node = iter.nextNode()
      }

      textNodes.forEach(textNode => {
        const parent = textNode.parentElement
        const start = textNode.nodeValue.indexOf(entity.match)
        if (start !== -1) {
          if (start > 0) {
            const startText = doc.createTextNode(
              textNode.nodeValue.substring(0, start),
            )
            parent.appendChild(startText)
          }

          const linkText = doc.createTextNode(entity.match)
          const link = doc.createElement('a')
          link.setAttribute('href', entity.url)
          link.appendChild(linkText)
          parent.appendChild(link)

          const endText = doc.createTextNode(
            textNode.nodeValue.substring(start + entity.match.length),
          )
          parent.appendChild(endText)
          parent.removeChild(textNode)
        }
      })
    })
  }

  const linkHTML = entities => {
    const domParser = new DOMParser()
    const mainDoc = domParser.parseFromString(
      articleValues.patternDescription,
      'text/html',
    )
    const methodsDoc = domParser.parseFromString(
      articleValues.methods,
      'text/html',
    )
    const reagentsDoc = domParser.parseFromString(
      articleValues.reagents,
      'text/html',
    )
    const captionDoc = domParser.parseFromString(
      articleValues.imageCaption,
      'text/html',
    )

    entities.forEach(entity => {
      linkEntity(mainDoc, entity)
      linkEntity(methodsDoc, entity)
      linkEntity(reagentsDoc, entity)
      linkEntity(captionDoc, entity)
    })

    const serializer = new XMLSerializer()
    const mainOutput = serializer.serializeToString(mainDoc)
    const methodsOutput = serializer.serializeToString(methodsDoc)
    const reagentsOutput = serializer.serializeToString(reagentsDoc)
    const imageCaptionOutput = serializer.serializeToString(captionDoc)

    const newArticleValues = clone(articleValues)
    newArticleValues.patternDescription = mainOutput
    newArticleValues.methods = methodsOutput
    newArticleValues.reagents = reagentsOutput
    newArticleValues.imageCaption = imageCaptionOutput
    setArticleValues(newArticleValues)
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
      getEntities={getEntities}
      getKeywordSets={getKeywordSets}
      linkHTML={linkHTML}
      setFieldValue={setFieldValue}
      versionId={values.id}
    />
  )

  return (
    <Modal headerComponent={Header} size="large" {...rest}>
      <FullHeightSplit left={preview} right={linkPanel} splitOn={60} />
    </Modal>
  )
}

export default ArticlePreviewModal
