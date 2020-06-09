const { logger } = require('@coko/server')

exports.up = knex => {
  try {
    return knex.schema.createTable('chat_threads', table => {
      table.uuid('id').primary()
      table
        .timestamp('created', { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now())
      table.timestamp('updated', { useTz: true })

      table
        .uuid('manuscript_id')
        .references('manuscripts.id')
        .notNullable()

      table.uuid('reviewer_id').references('users.id')

      table
        .enu('chat_type', ['scienceOfficer', 'reviewer', 'author'])
        .notNullable()

      table.text('type')
    })
  } catch (e) {
    logger.error('Chat Thread: Initial: Migration failed!')
    throw new Error(e)
  }
}

exports.down = knex => knex.schema.dropTable('chat_threads')
