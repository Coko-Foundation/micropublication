const BaseModel = require('@pubsweet/base-model')

const {
  arrayOfObjects,
  id,
  object,
  string,
  dateNotNullable,
} = require('../_helpers/types')

class CurationAnnotation extends BaseModel {
  static get tableName() {
    return 'curation_annotations'
  }

  constructor(properties) {
    super(properties)
    this.type = 'curationAnnotation'
  }

  static get schema() {
    return {
      properties: {
        anatomyTerms: arrayOfObjects,
        assay: object,
        cellularComponent: arrayOfObjects,
        dateAssigned: dateNotNullable,
        evidence: string,
        gene: object,
        genotype: string,
        involved: string,
        lifeStages: arrayOfObjects,
        noctuamodel: string,
        object: arrayOfObjects,
        phenotype: object,
        phenotypeStatement: string,
        phenotypeTerms: arrayOfObjects,
        remark: string,
        whenExpressed: arrayOfObjects,
        whereExpressed: arrayOfObjects,
        manuscriptId: id,
        type: string,
      },
    }
  }
}

module.exports = CurationAnnotation
