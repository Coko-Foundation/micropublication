/* eslint-disable react/prop-types */

import React, { useState } from 'react'
import styled from 'styled-components'
import ReactTable from 'react-table'

import { clone, uniqBy } from 'lodash'

import { th } from '@pubsweet/ui-toolkit'
import { Link, IconButton, Icon } from '@pubsweet/ui'

import { Accordion, Button, Select, TextField } from '../common/index'
import searchAlliance from '../../../app/fetch/AllianceApi'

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
  justify-content: center;
`

const DeleteButton = styled(IconButton)`
  min-width: calc(${th('gridUnit')} * 16);
`

const StyledTextField = styled(TextField)`
  margin-bottom: 0;
  width: calc(${th('gridUnit')} * 28);
`

const StyledSelect = styled(Select)`
  width: 50%;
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
    entities
      .map((entity, index) => {
        const { match, source, type, sourceId, url } = entity
        let row
        if (!entity.deleted) {
          const deleteCell = () => {
            const deleteEntity = () => {
              deleteRow(index)
            }
            return <DeleteButton icon="x_square" onClick={deleteEntity} />
          }

          let { count } = entity

          for (let i = index + 1; i < entities.length; i += 1) {
            if (!entities.deleted && entities[i].sourceId === sourceId) {
              count += entities[i].count
            }
          }

          row = {
            symbol: match,
            count,
            source: source && source.replace('_', ' '),
            type,
            sourceId,
            sourceUrl: url,
            delete: deleteCell(),
          }
        }

        return row
      })
      .filter(r => r),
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
  const { deleteRow, predictions, setPredictions } = props

  if (!predictions) {
    return <EmptyMessage>No entities</EmptyMessage>
  }

  const rows = predictions
    .map((prediction, index) => {
      let row
      if (!prediction.deleted) {
        const deleteCell = () => {
          const deleteEntity = () => {
            deleteRow(index)
          }
          return <IconButton icon="x_square" onClick={deleteEntity} />
        }
        const sourceIdCell = () => {
          const setPredictionSourceId = event => {
            const clonedPredictions = clone(predictions)
            clonedPredictions[index].sourceId = event.target.value
            setPredictions(clonedPredictions)
          }
          return (
            <StyledTextField
              onChange={setPredictionSourceId}
              placeholder="Enter Source ID"
              value={prediction.sourceId}
            />
          )
        }
        row = {
          symbol: prediction.match,
          type: prediction.type,
          sourceId: sourceIdCell(),
          delete: deleteCell(),
        }
      }
      return row
    })
    .filter(p => p)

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
      accessor: 'sourceId',
      Header: 'Source ID',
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
      sourceId: entity.sourceId,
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
      accessor: 'sourceId',
      Header: 'Source ID',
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
    exportEntities,
    savedEntities,
    getEntities,
    getKeywordSets,
    linkHTML,
    newEntity,
    predictEntities,
    updateEntities,
  } = props

  const matchedEntities = savedEntities.filter(e => e.method === 'matched')
  const predictedEntities = savedEntities.filter(e => e.method === 'predicted')
  const addedEntities = savedEntities.filter(e => e.method === 'added')

  const [entities, setEntities] = useState(matchedEntities || [])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [predictions, setPredictions] = useState(predictedEntities || [])
  const [kws, setKWS] = useState(null)
  const [newEntities, setNewEntities] = useState(addedEntities || [])
  const [entityType, setEntityType] = useState(null)
  const [newSourceId, setNewSourceId] = useState(null)

  const deleteRow = index => {
    deleteLinks([entities[index]])
    // const clonedEntities = clone(entities)
    entities[index].deleted = true
    // clonedEntities.splice(index, 1)

    setEntities(entities)
  }

  const deletePrediction = index => {
    deleteLinks([predictions[index]])
    predictions[index].deleted = true
    // const newPredictions = clone(predictions)
    // newPredictions.splice(index, 1)
    setPredictions(predictions)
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
          goEntity.type = 'GOBP'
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
        const fixedEntities = fixGeneOntology(entitiesWithCounts)
        setEntities(uniqBy([...fixedEntities, ...entities], e => e.match))
        setLoading(false)
      })
  }

  const saveEntities = () => {
    setSaving(true)
    const entitiesToSave = entities.map(entity => {
      const clonedEntity = clone(entity)
      clonedEntity.method = 'matched'
      delete clonedEntity.count
      return clonedEntity
    })

    const predictedToSave = predictions.map(prediction => {
      const clonedPrediction = clone(prediction)
      clonedPrediction.method = 'predicted'
      clonedPrediction.source = ''
      clonedPrediction.url = ''
      clonedPrediction.sourceId = clonedPrediction.sourceId || ''
      delete clonedPrediction.count
      return clonedPrediction
    })

    const newToSave = newEntities.map(added => {
      const clonedAdded = clone(added)
      clonedAdded.method = 'added'
      clonedAdded.source = ''
      clonedAdded.url = ''
      delete clonedAdded.count
      return clonedAdded
    })

    updateEntities([...entitiesToSave, ...predictedToSave, ...newToSave]).then(
      () => {
        setSaving(false)
      },
    )
  }

  const updatePredictionTable = async () => {
    Promise.all(
      predictEntities()
        .filter(
          prediction =>
            !entities.some(entity => entity.match === prediction.match),
        )
        .map(async entity => {
          const clonedEntity = clone(entity)
          const { type, match } = entity

          const query = type === 'PROTEIN' ? match.toLowerCase() : match

          const category = {
            GENE: 'gene',
            VARIANT: 'allele',
            PROTEIN: 'gene',
            STRAIN: 'model',
          }

          if (entity.type !== 'TRANSGENE') {
            await searchAlliance(query, category[type])
              .then(res => res.json())
              .then(results => {
                if (
                  results.results.length > 0 &&
                  results.results[0].name === query
                ) {
                  clonedEntity.sourceId = results.results[0].primaryKey
                }
              })
          }
          return clonedEntity
        }),
    ).then(values => setPredictions(values))
  }

  const saveNewEntity = () => {
    const entity = {
      match: newEntity,
      type: entityType,
      method: 'added',
      sourceId: newSourceId,
    }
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
    {
      label: 'ANATOMY',
      value: 'ANATOMY',
    },
    {
      label: 'LIFESTAGE',
      value: 'LIFESTAGE',
    },
  ]

  const setNewEntityType = selectedType => {
    const { value } = selectedType
    setEntityType(value)
    if (newEntity) {
      const query = value === 'PROTEIN' ? newEntity.toLowerCase() : newEntity

      const category = {
        GENE: 'gene',
        VARIANT: 'allele',
        PROTEIN: 'gene',
        STRAIN: 'model',
      }

      if (category[value]) {
        searchAlliance(query, category[value])
          .then(res => res.json())
          .then(results => {
            if (
              results.results.length > 0 &&
              results.results[0].name === newEntity.trim()
            ) {
              setNewSourceId(results.results[0].primaryKey)
            }
          })
      }
    }
  }

  const setNewEntitySourceId = event => {
    setNewSourceId(event.target.value)
  }

  return (
    <div>
      <Button ghost loading={saving} onClick={saveEntities} size="small">
        <Icon primary size={2}>
          save
        </Icon>
        Save
      </Button>
      <Button ghost icon="refresh-ccw" onClick={revertEntities} size="small">
        <Icon primary size={2}>
          refresh-ccw
        </Icon>
        Revert
      </Button>
      <Button ghost icon="download" onClick={exportEntities} size="small">
        <Icon primary size={2}>
          download
        </Icon>
        Download
      </Button>

      <Accordion label="Linking" startExpanded>
        <Wrapper>
          <StyledSelect
            async
            defaultOptions
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            loadOptions={loadOptions}
            name="kws"
            onChange={setKWS}
            placeholder="Select Keyword Set..."
          />
          <Button ghost loading={loading} onClick={changeKWS} size="small">
            <Icon primary size={2}>
              link
            </Icon>
            Link
          </Button>
        </Wrapper>

        <EntityTable
          deleteRow={deleteRow}
          entities={entities}
          loading={loading}
        />
      </Accordion>

      <Accordion label="Prediction" startExpanded>
        <Wrapper>
          <Button ghost onClick={updatePredictionTable} size="small">
            <Icon primary size={2}>
              search
            </Icon>
            Predict
          </Button>
        </Wrapper>

        <PredictionTable
          deleteRow={deletePrediction}
          predictions={predictions}
          setPredictions={setPredictions}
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
            placeholder="Select Type..."
          />
          <StyledTextField
            onChange={setNewEntitySourceId}
            placeholder="Source ID"
            value={newSourceId}
          />
          <Button
            disabled={!newEntity || !entityType}
            ghost
            icon="plus"
            onClick={saveNewEntity}
            size="small"
          >
            <Icon primary size={2}>
              plus
            </Icon>
            Add
          </Button>
        </Wrapper>
        <NewEntityTable deleteRow={deleteNewEntity} newEntities={newEntities} />
      </Accordion>
    </div>
  )
}

export default LinkPanel
