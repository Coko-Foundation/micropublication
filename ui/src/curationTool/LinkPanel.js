/* eslint-disable react/prop-types */

import React, { useState } from 'react'
import styled from 'styled-components'
import ReactTable from 'react-table'

import { clone, uniqBy } from 'lodash'

import { th } from '@pubsweet/ui-toolkit'
import { Link, IconButton } from '@pubsweet/ui'

import { Accordion, Button, Select, TextField } from '../common/index'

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

const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-around;
`

const DeleteButton = styled(IconButton)`
  min-width: calc(${th('gridUnit')} * 16);
`

const StyledTextField = styled(TextField)`
  margin-bottom: 0;
  width: calc(${th('gridUnit')} * 28);
`

const EntityTable = props => {
  const { deleteRow, entities, loading } = props

  if (loading) {
    return <EmptyMessage>Retrieving entities from Bioentity.link</EmptyMessage>
  }

  if (!entities) {
    return <EmptyMessage>No entities</EmptyMessage>
  }

  const rows = uniqBy(
    entities.map((entity, index) => {
      const deleteCell = () => {
        const deleteEntity = () => {
          deleteRow(index)
        }
        return <DeleteButton icon="x_square" onClick={deleteEntity} />
      }

      let { count } = entity

      for (let i = index + 1; i < entities.length; i += 1) {
        if (entities[i].sourceId === entity.sourceId) {
          count += entities[i].count
        }
      }

      const row = {
        symbol: entity.match,
        count,
        source: entity.source.replace('_', ' '),
        type: entity.type,
        sourceId: entity.sourceId,
        sourceUrl: entity.url,
        delete: deleteCell(),
      }

      return row
    }),
    row => row.sourceId,
  )

  const columns = [
    {
      accessor: 'symbol',
      Header: 'Symbol',
    },
    {
      accessor: 'count',
      Header: 'Count',
      width: 50,
    },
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
      width: 60,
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
          defaultPageSize={entities.length}
          minRows={0}
          resizable={false}
          showPagination={false}
        />
      )}
    </React.Fragment>
  )
}

const PredictionTable = props => {
  const { deleteRow, predictions } = props

  if (!predictions) {
    return <EmptyMessage>No entities</EmptyMessage>
  }

  const rows = predictions.map((prediction, index) => {
    const deleteCell = () => {
      const deleteEntity = () => {
        deleteRow(index)
      }
      return <IconButton icon="x_square" onClick={deleteEntity} />
    }
    const row = {
      symbol: prediction.match,
      type: prediction.type,
      delete: deleteCell(),
    }

    return row
  })

  const columns = [
    {
      accessor: 'symbol',
      Header: 'Symbol',
    },
    {
      accessor: 'type',
      Header: 'Type',
    },
    {
      accessor: 'delete',
      Header: 'Delete',
    },
  ]

  return (
    <React.Fragment>
      {(!predictions || predictions.length === 0) && (
        <EmptyMessage>There are currently no predicted entities</EmptyMessage>
      )}

      {predictions && predictions.length > 0 && (
        <Table
          className="-striped -highlight"
          columns={columns}
          data={rows}
          defaultPageSize={predictions.length}
          minRows={0}
          resizable={false}
          showPagination={false}
        />
      )}
    </React.Fragment>
  )
}

const NewEntityTable = props => {
  const { deleteRow, newEntities } = props

  if (!newEntities) {
    return <EmptyMessage>No entities</EmptyMessage>
  }

  const rows = newEntities.map((entity, index) => {
    const deleteCell = () => {
      const deleteEntity = () => {
        deleteRow(index)
      }
      return <IconButton icon="x_square" onClick={deleteEntity} />
    }
    const row = {
      symbol: entity.match,
      type: entity.type,
      delete: deleteCell(),
    }

    return row
  })

  const columns = [
    {
      accessor: 'symbol',
      Header: 'Symbol',
    },
    {
      accessor: 'type',
      Header: 'Type',
    },
    {
      accessor: 'delete',
      Header: 'Delete',
    },
  ]

  return (
    <React.Fragment>
      {(!newEntities || newEntities.length === 0) && (
        <EmptyMessage>There are currently no added entities</EmptyMessage>
      )}

      {newEntities && newEntities.length > 0 && (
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
  const {
    deleteLinks,
    savedEntities,
    getEntities,
    getKeywordSets,
    linkHTML,
    newEntity,
    predictEntities,
    updateEntities,
  } = props

  const [entities, setEntities] = useState(savedEntities || [])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [predictions, setPredictions] = useState([])
  const [kws, setKWS] = useState(null)
  const [newEntities, setNewEntities] = useState([])
  const [entityType, setEntityType] = useState(null)

  const deleteRow = index => {
    deleteLinks([entities[index]])
    const clonedEntities = clone(entities)
    clonedEntities.splice(index, 1)
    setEntities(clonedEntities)
  }

  const deletePrediction = index => {
    deleteLinks([predictions[index]])
    const newPredictions = clone(predictions)
    newPredictions.splice(index, 1)
    setPredictions(newPredictions)
  }

  const deleteNewEntity = index => {
    deleteLinks([newEntities[index]])
    const clonedNewEntities = clone(newEntities)
    clonedNewEntities.splice(index, 1)
    setNewEntities(clonedNewEntities)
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

  const revertEntities = () => {
    deleteLinks([...entities, ...predictions, ...newEntities])
    setEntities([])
    setPredictions([])
    setNewEntities([])
  }

  const fixGeneOntology = entitiesToFix =>
    entitiesToFix.map(entity => {
      if (entity.type === 'GENEONTOLOGY') {
        const goEntity = clone(entity)
        if (goEntity.source === 'GO_bp') {
          newEntity.type = 'GOBP'
        } else if (goEntity.source === 'GO_cc') {
          goEntity.type = 'GOCC'
        } else if (goEntity.source === 'GO_mf') {
          goEntity.type = 'GOMF'
        }
        return goEntity
      }
      return entity
    })

  const changeKWS = () => {
    if (!kws) return
    setLoading(true)

    getEntities(kws.name)
      .then(res => res.json())
      .then(result => {
        const sortedEntities = result.sort((a, b) => {
          if (a.match.length < b.match.length) return 1
          if (a.match.length > b.match.length) return -1
          return 0
        })
        const entitiesWithCounts = linkHTML(sortedEntities)
        console.log(entitiesWithCounts)
        const fixedEntities = fixGeneOntology(entitiesWithCounts)
        console.log(fixedEntities)
        setEntities(uniqBy([...fixedEntities, ...entities], e => e.match))
        setLoading(false)
      })
  }

  const saveEntities = () => {
    setSaving(true)
    const entitiesToSave = entities.map(entity => {
      const clonedEntity = clone(entity)
      delete clonedEntity.count
      return clonedEntity
    })
    updateEntities(entitiesToSave).then(() => {
      setSaving(false)
    })
  }

  const updatePredictionTable = () => {
    const temp = predictEntities().filter(
      prediction => !entities.some(entity => entity.match === prediction.match),
    )

    setPredictions(temp)
  }

  const saveNewEntity = () => {
    const entity = { match: newEntity, type: entityType, predicted: true }
    linkHTML([entity])
    setNewEntities([entity, ...newEntities])
  }

  const entityTypes = [
    {
      label: 'GENE',
      value: 'GENE',
    },
    {
      label: 'PROTEIN',
      value: 'PROTEIN',
    },
    {
      label: 'VARIANT',
      value: 'VARIANT',
    },
    {
      label: 'TRANSGENE',
      value: 'TRANSGENE',
    },
    {
      label: 'STRAIN',
      value: 'STRAIN',
    },
  ]

  const setNewEntityType = selectedType => {
    setEntityType(selectedType.value)
  }

  return (
    <div>
      <Button onClick={revertEntities}>Revert</Button>

      <Accordion label="Linking" startExpanded>
        <Wrapper>
          <Select
            async
            defaultOptions
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            loadOptions={loadOptions}
            name="kws"
            onChange={setKWS}
          />
          <Button loading={loading} onClick={changeKWS} primary>
            Link
          </Button>
          <Button loading={saving} onClick={saveEntities} primary>
            Save
          </Button>
        </Wrapper>

        <EntityTable
          deleteRow={deleteRow}
          entities={entities}
          loading={loading}
        />
      </Accordion>

      <Accordion label="Prediction" startExpanded>
        <Button onClick={updatePredictionTable}>Predict</Button>

        <PredictionTable
          deleteRow={deletePrediction}
          predictions={predictions}
        />
      </Accordion>

      <Accordion label="New Entity" startExpanded>
        <Wrapper>
          <StyledTextField
            placeholder="Highlight the entity in the manuscript"
            readOnly
            value={newEntity && newEntity.trim()}
          />
          <Select
            menuPlacement="top"
            onChange={setNewEntityType}
            options={entityTypes}
          />
          <Button
            disabled={!newEntity || !entityType}
            onClick={saveNewEntity}
            primary
          >
            Add
          </Button>
        </Wrapper>
        <NewEntityTable deleteRow={deleteNewEntity} newEntities={newEntities} />
      </Accordion>
    </div>
  )
}

export default LinkPanel
