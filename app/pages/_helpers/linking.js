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

    // const entityRE = new RegExp(`\\W*(${entity.match})\\W*`)
    // const start = textValue.indexOf(entity.match)
    const charTest = /\w/
    textNodes.forEach(textNode => {
      const parent = textNode.parentElement
      const textValue = textNode.nodeValue
      const start = textValue.indexOf(entity.match)
      // const match = textValue.match(entityRE)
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

        const startText = textValue.substring(0, start)
        const startNode = doc.createTextNode(startText)
        parent.insertBefore(startNode, textNode)

        const linkText = doc.createTextNode(entity.match)
        const link = doc.createElement('a')
        link.setAttribute('href', entity.url)
        link.appendChild(linkText)
        parent.insertBefore(link, textNode)

        // if (start + entity.match.length > )
        const endText = textValue.substring(start + entity.match.length)
        const endNode = doc.createTextNode(endText)
        parent.insertBefore(endNode, textNode)

        parent.removeChild(textNode)
      }
    })
  })
}

const linkHTML = (version, entities) => {
  const domParser = new DOMParser()
  const mainDoc = domParser.parseFromString(
    version.patternDescription,
    'text/html',
  )
  const methodsDoc = domParser.parseFromString(version.methods, 'text/html')
  const reagentsDoc = domParser.parseFromString(version.reagents, 'text/html')
  const captionDoc = domParser.parseFromString(
    version.imageCaption,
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

  const newData = clone(version)

  newData.patternDescription = mainOutput
  newData.methods = methodsOutput
  newData.reagents = reagentsOutput
  newData.imageCaption = imageCaptionOutput
  return newData
}

export default linkHTML
