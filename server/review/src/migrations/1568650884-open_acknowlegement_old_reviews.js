/* eslint-disable import/no-dynamic-require */

const path = require('path')

const modelPath = path.join(process.cwd(), 'server', 'review', 'src', 'review')
const Review = require(modelPath)

exports.up = async knex => {
  const reviews = await Review.query()

  await Promise.all(
    reviews.map(async review => {
      if (review.status.submitted) {
        await review.$query().patch({
          openAcknowledgement: false,
        })
      }
    }),
  )
}
