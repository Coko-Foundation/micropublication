import { clone, uniq } from 'lodash'
import pluralize from 'pluralize'

const linkEntity = (doc, entity) => {
  const paragraphs = doc.getElementsByTagName('p')
  Array.from(paragraphs).forEach(paragraph => {
    const iter = document.createNodeIterator(paragraph, NodeFilter.SHOW_TEXT)
    let node = iter.nextNode()
    const textNodes = []
    while (node) {
      textNodes.push(node)
      node = iter.nextNode()
    }

    const charTest = /[\w^:]/
    textNodes.forEach(textNode => {
      const parent = textNode.parentElement
      if (!parent) return
      const textValue = textNode.nodeValue
      //  const start = textValue.indexOf(entity.match)
      // Escape entity for regular expression
      const pattern = RegExp(
        entity.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      )

      if (parent.nodeName !== 'A' && parent.nodeName !== 'INS') {
        const result = pattern.exec(textValue)
        if (result) {
          if (
            result.index > 0 &&
            charTest.test(textValue.substring(result.index - 1, result.index))
          )
            return
          if (
            result.index + entity.match.length < textValue.length &&
            charTest.test(
              textValue.substring(
                result.index + entity.match.length,
                result.index + entity.match.length + 1,
              ),
            )
          )
            return
          if (
            entity.sourceId &&
            entity.sourceId.indexOf('FB') === 0 &&
            parent.nodeName !== 'I'
          )
            return

          const startText = textValue.substring(0, result.index)
          const startNode = doc.createTextNode(startText)
          parent.insertBefore(startNode, textNode)

          const linkText = doc.createTextNode(entity.match)
          const link =
            entity.method === 'prediction' || entity.method === 'added'
              ? doc.createElement('ins')
              : doc.createElement('a')
          link.setAttribute('href', entity.url)
          link.appendChild(linkText)
          parent.insertBefore(link, textNode)

          const endText = textValue.substring(
            result.index + entity.match.length,
          )
          const endNode = doc.createTextNode(endText)
          parent.insertBefore(endNode, textNode)
          parent.removeChild(textNode)

          // result = pattern.exec(textValue)
          linkEntity(doc, entity)
        }
      }
    })
  })
}

const linkDoc = (html, entities) => {
  if (!entities) return html

  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(html, 'text/html')

  entities.forEach(entity => {
    linkEntity(mainDoc, entity)
    if (
      entity.type === 'LIFESTAGE' ||
      entity.type === 'ANATOMY' ||
      entity.type === 'GOCC'
    ) {
      const clonedEntity = clone(entity)
      clonedEntity.match = pluralize(entity.match)
      linkEntity(mainDoc, clonedEntity)
    }
  })

  const serializer = new XMLSerializer()
  const mainOutput = serializer.serializeToString(mainDoc)

  return mainOutput
}

const linkHTML = (version, entities) => {
  if (!version) return entities
  const newData = clone(version)

  newData.patternDescription = linkDoc(version.patternDescription, entities)
  newData.methods = linkDoc(version.methods, entities)
  newData.reagents = linkDoc(version.reagents, entities)
  newData.imageCaption = linkDoc(version.imageCaption, entities)
  return newData
}

const deleteEntity = (html, entity) => {
  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(html, 'text/html')

  const elements =
    entity.method === 'prediction' || entity.method === 'added'
      ? mainDoc.getElementsByTagName('INS')
      : mainDoc.getElementsByTagName('A')
  Array.from(elements).forEach(element => {
    if (element.text === entity.match || element.textContent === entity.match) {
      const textNode = mainDoc.createTextNode(entity.match)
      element.parentNode.replaceChild(textNode, element)
    }
  })

  const serializer = new XMLSerializer()
  const mainOutput = serializer.serializeToString(mainDoc)

  return mainOutput
}

const deleteLinks = (version, entity) => {
  const newData = clone(version)

  newData.patternDescription = deleteEntity(version.patternDescription, entity)
  newData.methods = deleteEntity(version.methods, entity)
  newData.reagents = deleteEntity(version.reagents, entity)
  newData.imageCaption = deleteEntity(version.imageCaption, entity)

  const clonedEntity = clone(entity)
  clonedEntity.match = pluralize(entity.match)
  newData.patternDescription = deleteEntity(
    newData.patternDescription,
    clonedEntity,
  )
  newData.methods = deleteEntity(newData.methods, clonedEntity)
  newData.reagents = deleteEntity(newData.reagents, clonedEntity)
  newData.imageCaption = deleteEntity(newData.imageCaption, clonedEntity)

  return newData
}

const countEntity = (html, entity) => {
  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(html, 'text/html')
  let linkCount = 0

  const anchors = mainDoc.getElementsByTagName('A')
  Array.from(anchors).forEach(anchor => {
    const plural = pluralize(entity.match)
    if (anchor.text === entity.match || anchor.text === plural) {
      linkCount += 1
    }
  })
  return linkCount
}

const countLinks = (version, entities) => {
  if (!entities) return []

  const newEntities = entities
    .map(entity => {
      const newEntity = clone(entity)
      newEntity.count = 0
      if (entity.method === 'prediction' || entity.method === 'added') {
        newEntity.count = 1
      } else {
        newEntity.count += countEntity(version.patternDescription, entity)
        newEntity.count += countEntity(version.methods, entity)
        newEntity.count += countEntity(version.reagents, entity)
        newEntity.count += countEntity(version.imageCaption, entity)
      }
      return newEntity
    })
    .filter(entity => entity.count > 0)

  return newEntities
}

const applyRegex = (html, pattern, italicRequired) => {
  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(html, 'text/html')

  const matches = []

  const charTest = /\w/

  const elements = italicRequired
    ? mainDoc.getElementsByTagName('I')
    : mainDoc.getElementsByTagName('P')
  Array.from(elements).forEach(element => {
    let result = pattern.exec(element.textContent)
    while (result) {
      if (
        result &&
        !charTest.test(
          result.input.substring(result.index - 1, result.index),
        ) &&
        !charTest.test(
          result.input.substring(
            result.index + result[0].length,
            result.index + result[0].length + 1,
          ),
        )
      ) {
        matches.push(result[0])
      }
      result = pattern.exec(element.textContent)
    }
  })
  return uniq(matches)
}

const predictEntities = version => {
  const { patternDescription, methods, reagents, imageCaption } = version
  const html = `${patternDescription} ${methods} ${reagents} ${imageCaption}`

  const genes = /(?:Bma-|Cel-|Cbr-|Cre-|Cbn-|Cjp-|Ovo-|Ppa-|Sra-|Tmu-)?[a-z]{1,4}-\d+/g
  const proteins = /[A-Z]{1,4}-\d+/g
  const variations = /[a-z]{1,3}\d+/g
  const complexVariations = /[a-z]{1,3}\d+[a-z]{1,3}\d+(?!\.\d+)/g
  const transgenes = /[a-z]{1,3}(Is|Si|Ex)\d+/g
  const strains = /[A-Z]{1,3}\d+/g

  const geneMatches = applyRegex(html, genes, true)
  const proteinMatches = applyRegex(html, proteins, false)
  const variationMatches = applyRegex(html, variations, true)
  const complexVariationMatches = applyRegex(html, complexVariations, true)
  const transgeneMatches = applyRegex(html, transgenes, true)
  const strainMatches = applyRegex(html, strains, false)

  const predictions = []
  geneMatches.forEach(gene => {
    predictions.push({ match: gene, type: 'GENE', method: 'prediction' })
  })

  proteinMatches.forEach(protein =>
    predictions.push({ match: protein, type: 'PROTEIN', method: 'prediction' }),
  )
  variationMatches.forEach(variation =>
    predictions.push({
      match: variation,
      type: 'VARIANT',
      method: 'prediction',
    }),
  )
  complexVariationMatches.forEach(complexVariation =>
    predictions.push({
      match: complexVariation,
      type: 'VARIANT',
      method: 'prediction',
    }),
  )
  transgeneMatches.forEach(transgene =>
    predictions.push({
      match: transgene,
      type: 'TRANSGENE',
      method: 'prediction',
    }),
  )
  strainMatches.forEach(strain =>
    predictions.push({ match: strain, type: 'STRAIN', method: 'prediction' }),
  )

  return predictions
}

export { linkHTML, countLinks, deleteLinks, predictEntities }
