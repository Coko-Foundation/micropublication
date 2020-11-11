const { transaction } = require('objection')
const { cloneDeep } = require('lodash')

const { CurationAnnotation } = require('@pubsweet/models')
const logger = require('@pubsweet/logger')

const curationAnnotations = async (_, { manuscriptId }, ctx) => {
  const annotations = CurationAnnotation.query().where({ manuscriptId })
  const dateFixAnnotations = annotations.map(annotation => {
    const clonedAnnotation = cloneDeep(annotation)
    clonedAnnotation.dateAssigned = annotation.created
    return clonedAnnotation
  })
  return dateFixAnnotations || []
}

const deleteAnnotation = async (_, { id }) => {
  try {
    await transaction(CurationAnnotation.knex(), async trx => {
      await CurationAnnotation.query(trx).deleteById(id)
    })
    return id
  } catch (e) {
    logger.error('Delete annotation: Transaction failed! Rolling back...')
    throw new Error(e)
  }
}

const saveAnnotation = async (_, { manuscriptId, type, input }, ctx) => {
  const { annotationId } = input
  try {
    await transaction(CurationAnnotation.knex(), async trx => {
      const annotation = await CurationAnnotation.query(trx).findById(
        annotationId,
      )
      const inputClone = cloneDeep(input)
      delete inputClone.annotationId
      const patch = { manuscriptId, type, ...inputClone }

      if (annotation) {
        await annotation.$query(trx).patch(patch)
      } else {
        await CurationAnnotation.query(trx).insert(patch)
      }
    })
    return annotationId
  } catch (e) {
    logger.error('Save annotation: Transaction failed! Rolling back...')
    throw new Error(e)
  }
}

module.exports = {
  curationAnnotations,
  deleteAnnotation,
  saveAnnotation,
}
