const BaseModel = require('@pubsweet/base-model')
const { Team } = require('@pubsweet/models')

const {
  arrayOfObjectsNullable,
  arrayOfStrings,
  boolean,
  id,
  object,
  string,
} = require('../_helpers/types')

class Manuscript extends BaseModel {
  static get tableName() {
    return 'manuscripts'
  }

  constructor(properties) {
    super(properties)
    this.type = 'manuscript'
  }

  static get schema() {
    return {
      properties: {
        categories: arrayOfStrings,
        currentlyWith: id,
        data: object,
        dataType: string,
        dbReferenceId: string,
        doi: string,
        entities: arrayOfObjectsNullable,
        history: object,
        isDataTypeSelected: boolean,
        isInitiallySubmitted: boolean,
        pmcId: string,
        pmId: string,
        species: arrayOfStrings,
        submissionTypes: arrayOfStrings,
      },
    }
  }

  async $beforeDelete() {
    await Team.deleteAssociated(this.data.type, this.id)
  }
}

module.exports = Manuscript
