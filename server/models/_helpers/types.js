const boolean = {
  type: 'boolean',
}

const booleanDefaultFalse = {
  type: 'boolean',
  default: false,
}

const booleanDefaultTrue = {
  type: 'boolean',
  default: true,
}

const id = {
  type: 'string',
  format: 'uuid',
}

const email = {
  type: 'string',
  format: 'email',
}

const password = {
  type: 'string',
  minLength: 8,
}

const string = {
  type: 'string',
}

const stringNotEmpty = {
  type: 'string',
  minLength: 1,
}

const arrayOfIds = {
  type: 'array',
  items: id,
  default: [],
}

const arrayOfStrings = {
  type: 'array',
  items: stringNotEmpty,
  default: [],
}

module.exports = {
  arrayOfIds,
  arrayOfStrings,
  boolean,
  booleanDefaultFalse,
  booleanDefaultTrue,
  email,
  id,
  password,
  string,
  stringNotEmpty,
}
