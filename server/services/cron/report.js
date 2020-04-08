const { cron } = require('@coko/server')
const { Manuscript, ManuscriptVersion } = require('@pubsweet/models')

const notify = require('../notify')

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

cron.schedule('*/1 * * * *', async () => {
  const manuscripts = await Manuscript.query().where({
    isInitiallySubmitted: true,
  })

  const versions = await Promise.all(
    manuscripts.map(async manuscript =>
      ManuscriptVersion.query()
        .where({
          manuscriptId: manuscript.id,
          submitted: true,
        })
        .orderBy('created', 'desc')
        .first(),
    ),
  )

  const counts = { accepted: 0, rejected: 0, submitted: 0, inTheWorks: 0 }
  versions.forEach(version => {
    const created = new Date(Number(version.created))
    const updated = new Date(Number(version.updated))
    const now = Date.now()
    const week = 24 * 60 * 60 * 1000 * 30
    if (now - created < week) {
      counts.submitted += 1
    } else if (now - updated < week) {
      if (version.decision === 'accept') {
        counts.accepted += 1
      } else if (version.decision === 'reject') {
        counts.rejected += 1
      }
      counts.inTheWorks += 1
    } else if (!version.decision) {
      counts.inTheWorks += 1
    }
  })

  notify('editorReport', counts)
})
