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

/*
const getEntities = async doi => {
  if (!doi || doi === 'Undefined') return null
  return fetch(`https://bioentity.link/dmc/publication/lexica/${doi}`)
    .then(res => res.json())
    .then(result => result)
    .catch(error => {
      throw Error(error)
    })
}
*/

const CurationToolPage = props => {
  const { id: manuscriptId } = useParams()

  // const [entities, setEntities] = useState(null)
  // const [version, setVersion] = useState({})
  // const [isLoading, setLoading] = useState(false)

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

  if (!entities) {
    return <>No entities saved for this article</>
  }
  console.log(entities)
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

  /*
  useEffect(() => {
    if (manuscriptLoading) return
    // if (entities) return
    setVersion(last(manuscript.manuscript.versions))
    setLoading(false)
    
       
    try {
      getEntities(manuscript.manuscript.doi).then(result => {
        const fetchedEntities = get(result, 'entities')
        if (!fetchedEntities.ANATOMY_FUNCTION_ASSAY) {
          fetchedEntities.ANATOMY_FUNCTION_ASSAYS = [
            { value: 'Expression_mosaic' },
            { value: 'Genetic_mosaic' },
            { value: 'Laser_ablation' },
            { value: 'Optogenetic' },
            { value: 'Blastomere_isolation' },
            { value: 'Genetic_ablation' },
          ]
        }
        if (!fetchedEntities.ASSAYS) {
          fetchedEntities.ASSAYS = [
            { value: 'In situ Hybridization' },
            { value: 'Immunohistochemistry' },
            { value: 'Reporter gene' },
            { value: 'Western Blot' },
            { value: 'Northern blot' },
            { value: 'RT-PCR' },
          ]
        }
        setEntities(fetchedEntities)
        setLoading(false)
      })
    } catch (e) {
      setEntities(null)
      setLoading(false)
    }
    
  })
 */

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
