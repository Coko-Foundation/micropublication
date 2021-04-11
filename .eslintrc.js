const { eslint } = require('@coko/lint')

eslint.rules['import/no-extraneous-dependencies'][1].devDependencies.push(
  '**/__tests__/**',
  './scripts/seedManuscripts.js',
  './scripts/seedUsers.js',
)

module.exports = eslint
