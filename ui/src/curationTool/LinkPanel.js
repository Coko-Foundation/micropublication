/* eslint-disable react/prop-types */

import React, { useState } from 'react'
import styled from 'styled-components'
import ReactTable from 'react-table'

import { clone } from 'lodash'

import { th } from '@pubsweet/ui-toolkit'
import { Link } from '@pubsweet/ui'

import { Select } from '../common/index'
import DiscreetButton from '../common/DiscreetButton'

const EmptyMessage = styled.div`
  color: ${th('colorTextPlaceholder')};
  margin: 0 auto;
`

const Table = styled(ReactTable)`
  width: 100%;

  .rt-tbody {
    text-align: center;
  }

  .rt-th {
    &:focus {
      outline: none;
    }
  }

  div.rt-noData {
    display: none;
  }
`

const EntityTable = props => {
  const { deleteRow, entities, loading } = props

  if (loading) {
    return <EmptyMessage>Retrieving entities from Bioentity.link</EmptyMessage>
  }

  const rows = entities.map((entity, index) => {
    const deleteCell = () => {
      const deleteEntity = () => {
        deleteRow(index)
      }
      return <DiscreetButton onClick={deleteEntity}>X</DiscreetButton>
    }

    const row = {
      symbol: entity.match,
      count: entity.count,
      source: entity.source.replace('_', ' '),
      type: entity.type,
      sourceId: entity.sourceId,
      sourceUrl: entity.url,
      delete: deleteCell(),
    }

    return row
  })

  const columns = [
    {
      accessor: 'symbol',
      Header: 'Symbol',
    },
    //  {
    //    accessor: 'count',
    //    Header: 'Count',
    // },
    {
      accessor: 'source',
      Header: 'Source',
    },
    {
      accessor: 'type',
      Header: 'Type',
    },
    {
      accessor: 'sourceId',
      Header: 'Source Id',
      Cell: context => {
        const { sourceUrl, sourceId } = context.original
        return (
          <Link target="_blank" to={sourceUrl}>
            {sourceId}
          </Link>
        )
      },
    },
    {
      accessor: 'delete',
      Header: 'Delete',
    },
  ]

  return (
    <React.Fragment>
      {(!entities || entities.length === 0) && (
        <EmptyMessage>There are currently no identified entities</EmptyMessage>
      )}

      {entities && entities.length > 0 && (
        <Table
          className="-striped -highlight"
          columns={columns}
          data={rows}
          minRows={0}
          resizable={false}
          showPagination={false}
        />
      )}
    </React.Fragment>
  )
}

const LinkPanel = props => {
  const { getEntities, getKeywordSets, linkHTML } = props

  const [entities, setEntities] = useState([])
  const [loading, setLoading] = useState(false)

  const deleteRow = index => {
    const newEntities = clone(entities)
    newEntities.splice(index, 1)
    setEntities(newEntities)
  }

  const getOptionValue = option => option.uuid
  const getOptionLabel = option => option.name.replace('_', ' ')

  const loadOptions = async () =>
    getKeywordSets()
      .then(res => res.json())
      .then(
        result => result,
        error => {
          console.log(error)
        },
      )

  const changeKWS = async kws => {
    setLoading(true)

    return getEntities(kws.name)
      .then(res => res.json())
      .then(result => {
        const sortedEntities = result.sort((a, b) => {
          if (a.match.length < b.match.length) return 1
          if (a.match.length > b.match.length) return -1
          return 0
        })
        linkHTML(sortedEntities)
        setEntities(result)
        setLoading(false)
      })
  }

  return (
    <div>
      <Select
        async
        defaultOptions
        getOptionLabel={getOptionLabel}
        getOptionValue={getOptionValue}
        loadOptions={loadOptions}
        name="kws"
        onChange={changeKWS}
      />

      <EntityTable
        deleteRow={deleteRow}
        entities={entities}
        loading={loading}
      />
    </div>
  )
}

export default LinkPanel
