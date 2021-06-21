import React from 'react'
import { useParams } from 'react-router-dom'

import { useQuery, useMutation } from '@apollo/react-hooks'
import { clone, get, last } from 'lodash'

import { CurationTool } from '../../ui'
import {
  CURATION_ANNOTATIONS,
  SAVE_ANNOTATION,
  FULL_PREVIEW,
  DELETE_ANNOTATION,
} from '../graphql'
import { transformAnnotations, transformEntities } from './_helpers/common'
import { linkHTML } from './_helpers/linking'

const CurationToolPage = props => {
  const { id: manuscriptId } = useParams()

  const { data: manuscript, loading: manuscriptLoading } = useQuery(
    FULL_PREVIEW,
    {
      variables: { id: manuscriptId },
    },
  )

  const entities =
    manuscript &&
    manuscript.manuscript &&
    transformEntities(get(manuscript.manuscript, 'entities'))

  const { data, loading } = useQuery(CURATION_ANNOTATIONS, {
    variables: { manuscriptId },
  })

  const [deleteAnnotation] = useMutation(DELETE_ANNOTATION, {
    refetchQueries: [
      {
        query: CURATION_ANNOTATIONS,
        variables: { manuscriptId },
      },
    ],
  })

  const oldAnnotations = data && transformAnnotations(data.curationAnnotations)

  const [saveAnnotation] = useMutation(SAVE_ANNOTATION, {
    refetchQueries: [
      {
        query: CURATION_ANNOTATIONS,
        variables: { manuscriptId },
      },
    ],
  })

  const saveAnnotations = annotations => {
    annotations.expression.forEach(annotation => {
      const input = clone(annotation)
      delete input.dateAssigned
      delete input.assay.modId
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

    oldAnnotations.expression.forEach(annotation => {
      if (
        !annotations.expression.some(
          newAnnotation =>
            newAnnotation.annotationId === annotation.annotationId,
        )
      ) {
        deleteAnnotation({ variables: { id: annotation.annotationId } })
      }
    })
  }

  const version =
    manuscript &&
    manuscript.manuscript &&
    linkHTML(
      last(manuscript.manuscript.versions),
      manuscript.manuscript.entities,
    )

  return (
    <CurationTool
      anatomyFuncAnnotations={get(oldAnnotations, 'anatomyFunction', [])}
      entities={entities}
      exprAnnotations={get(oldAnnotations, 'expression', [])}
      loading={manuscriptLoading || loading}
      phenoAnnotations={get(oldAnnotations, 'phenotype', [])}
      saveAnnotations={saveAnnotations}
      version={version}
    />
  )
}

export default CurationToolPage
