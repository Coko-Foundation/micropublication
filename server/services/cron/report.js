const moment = require('moment')

const { cron } = require('@coko/server')
const { Manuscript, ManuscriptVersion } = require('@pubsweet/models')

<<<<<<< HEAD
const notify = require('../notify')
=======
// const notify = require('../notify')
>>>>>>> 2db6257... feat(*): cron report

// Log this every second
// cron.schedule('* * * * * *', () => {
//   console.log('this is the simplest thing')
// })

// Send an email every minute
// cron.schedule('*/1 * * * *', () => {
//   notify('articleAccepted', {
//     version: {
//       id: '1',
//     },
//   })
// })

cron.schedule('0 0 * * 2', async () => {
  const counts = {
    accepted: 0,
    rejected: 0,
    submitted: 0,
    published: 0,
    inTheWorks: 0,
  }

  const manuscripts = await Manuscript.query().where({
    isInitiallySubmitted: true,
  })

  const versions = await Promise.all(
    manuscripts.map(async manuscript => {
      if (
        moment()
          .subtract(7, 'days')
          .isBefore(manuscript.created)
      ) {
        counts.submitted += 1
      }

      return ManuscriptVersion.query()
        .where({
          manuscriptId: manuscript.id,
          submitted: true,
        })
        .orderBy('created', 'desc')
        .first()
    }),
  )

  versions.forEach(version => {
    const { decision, updated } = version
    if (
      moment()
        .subtract(7, 'days')
        .isBefore(updated)
    ) {
      if (decision === 'accept') {
        counts.accepted += 1
      } else if (decision === 'reject') {
        counts.rejected += 1
      } else if (decision === 'publish') {
        counts.published += 1
      } else {
        counts.inTheWorks += 1
      }
    } else if (!version.decision) {
      counts.inTheWorks += 1
    }
  })

  notify('editorReport', counts)
})
