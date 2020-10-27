import { clone } from 'lodash'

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

    const charTest = /\w/
    textNodes.forEach(textNode => {
      const parent = textNode.parentElement
      const textValue = textNode.nodeValue
      const start = textValue.indexOf(entity.match)

      if (parent.nodeName !== 'A' && start !== -1) {
        if (start > 0 && charTest.test(textValue.substring(start - 1, start)))
          return
        if (
          start + entity.match.length < textValue.length &&
          charTest.test(
            textValue.substring(
              start + entity.match.length,
              start + entity.match.length + 1,
            ),
          )
        )
          return
        if (entity.sourceId.indexOf('FB') === 0 && parent.nodeName !== 'I')
          return

        const startText = textValue.substring(0, start)
        const startNode = doc.createTextNode(startText)
        parent.insertBefore(startNode, textNode)

        const linkText = doc.createTextNode(entity.match)
        const link = doc.createElement('a')
        link.setAttribute('href', entity.url)
        link.appendChild(linkText)
        parent.insertBefore(link, textNode)

        const endText = textValue.substring(start + entity.match.length)
        const endNode = doc.createTextNode(endText)
        parent.insertBefore(endNode, textNode)

        parent.removeChild(textNode)
      }
    })
  })
}

const linkDoc = (html, entities) => {
  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(html, 'text/html')

  entities.forEach(entity => {
    linkEntity(mainDoc, entity)
  })

  const serializer = new XMLSerializer()
  const mainOutput = serializer.serializeToString(mainDoc)

  return mainOutput
}

const linkHTML = (version, entities) => {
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

  const anchors = mainDoc.getElementsByTagName('A')
  Array.from(anchors).forEach(anchor => {
    if (anchor.text === entity.match) {
      const textNode = mainDoc.createTextNode(entity.match)
      anchor.parentNode.replaceChild(textNode, anchor)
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
  return newData
}

const countEntity = (html, entity) => {
  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(html, 'text/html')
  let linkCount = 0

  const anchors = mainDoc.getElementsByTagName('A')
  Array.from(anchors).forEach(anchor => {
    if (anchor.text === entity.match) {
      linkCount += 1
    }
  })
  return linkCount
}

const countLinks = (version, entities) => {
  const newEntities = entities
    .map(entity => {
      const newEntity = clone(entity)
      newEntity.count = 0
      newEntity.count += countEntity(version.patternDescription, entity)
      newEntity.count += countEntity(version.methods, entity)
      newEntity.count += countEntity(version.reagents, entity)
      newEntity.count += countEntity(version.imageCaption, entity)
      return newEntity
    })
    .filter(entity => entity.count > 0)
  return newEntities
}

export { linkHTML, countLinks, deleteLinks }
