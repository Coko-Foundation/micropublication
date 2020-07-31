import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { useQuery, useMutation } from '@apollo/react-hooks'
import { clone, get, last } from 'lodash'

import { CurationTool } from '../../ui'
import { CURATION_ANNOTATIONS, SAVE_ANNOTATION, FULL_PREVIEW } from '../graphql'
import { transformAnnotations } from './_helpers/common'

const getEntities = async doi => {
  if (!doi || doi === 'Undefined') return null
  return fetch(`https://bioentity.link/dmc/publication/lexica/${doi}`)
    .then(res => res.json())
    .then(result => result)
    .catch(error => {
      throw Error(error)
    })
}

const CurationToolPage = props => {
  const { id: manuscriptId } = useParams()

  const [entities, setEntities] = useState(null)
  const [version, setVersion] = useState({})
  const [isLoading, setLoading] = useState(true)

  const { data: manuscript, loading: manuscriptLoading } = useQuery(
    FULL_PREVIEW,
    {
      variables: { id: manuscriptId },
    },
  )

  const { data } = useQuery(CURATION_ANNOTATIONS, {
    variables: { manuscriptId },
  })

  const oldAnnotations = data && transformAnnotations(data.curationAnnotations)

  const [saveAnnotation] = useMutation(SAVE_ANNOTATION)

  const saveAnnotations = annotations => {
    annotations.expression.forEach(annotation => {
      const input = clone(annotation)
      delete input.dateAssigned
      saveAnnotation({
        variables: {
          manuscriptId,
          type: 'expression',
          input,
        },
      })
    })

    annotations.phenotype.forEach(annotation => {
      const input = clone(annotation)
      delete input.dateAssigned
      saveAnnotation({
        variables: {
          manuscriptId,
          type: 'phenotype',
          input,
        },
      })
    })

    annotations.anatomyFunction.forEach(annotation => {
      const input = clone(annotation)
      delete input.dateAssigned
      saveAnnotation({
        variables: {
          manuscriptId,
          type: 'anatomyFunction',
          input,
        },
      })
    })
  }

  useEffect(() => {
    if (manuscriptLoading) return
    if (entities) return
    setVersion(last(manuscript.manuscript.versions))
    try {
      getEntities(manuscript.manuscript.doi).then(result => {
        const fetchedEntities = get(result, 'entities')
        setEntities(fetchedEntities)
        setLoading(false)
      })
    } catch (e) {
      setEntities(null)
      setLoading(false)
    }
  })

  return (
    <CurationTool
      anatomyFuncAnnotations={get(oldAnnotations, 'anatomyFunction', {})}
      entities={entities}
      exprAnnotations={get(oldAnnotations, 'expression', {})}
      loading={isLoading}
      phenoAnnotations={get(oldAnnotations, 'phenotype', {})}
      saveAnnotations={saveAnnotations}
      version={version}
    />
  )
}

export default CurationToolPage
