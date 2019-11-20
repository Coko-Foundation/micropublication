exports.up = knex =>
  knex.schema.table('manuscripts', table => {
    table.dropColumn('status')
  })
