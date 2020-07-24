import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { useQuery } from '@apollo/react-hooks'
import { last } from 'lodash'

import { CurationTool } from '../../ui'
import { FULL_PREVIEW } from '../graphql'

const getEntities = async doi =>
  fetch(`https://bioentity.link/dmc/publication/lexica/${doi}`)
    .then(res => res.json())
    .then(
      result => result,
      error => {
        console.log(error)
      },
    )

const CurationToolPage = props => {
  const { id: manuscriptId } = useParams()

  const [entities, setEntities] = useState(null)
  const [version, setVersion] = useState({})
  const [isLoading, setLoading] = useState(true)

  const { data, loading } = useQuery(FULL_PREVIEW, {
    variables: { id: manuscriptId },
  })

  useEffect(() => {
    if (loading) return
    if (entities) return
    setVersion(last(data.manuscript.versions))
    getEntities(data.manuscript.doi).then(result => {
      setEntities(result.entities)
      setLoading(false)
    })
  })

  return (
    <CurationTool entities={entities} loading={isLoading} version={version} />
  )
}

export default CurationToolPage
