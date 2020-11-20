const moment = require('moment')

const { cron } = require('@coko/server')
const { Manuscript, ManuscriptVersion } = require('@pubsweet/models')

const notify = require('../notify')

cron.schedule('0 0 * * 2', async () => {
  console.log('sending report')
  const articles = {
    accepted: [],
    rejected: [],
    submitted: [],
    published: [],
    inTheWorks: [],
  }

  const manuscripts = await Manuscript.query().where({
    isInitiallySubmitted: true,
  })

  const versions = await Promise.all(
    manuscripts.map(async manuscript => {
      const { created } = manuscript

      const version = await ManuscriptVersion.query()
        .where({
          manuscriptId: manuscript.id,
          submitted: true,
        })
        .orderBy('created', 'desc')
        .first()

      if (moment(created).isAfter(moment().subtract(7, 'days'))) {
        articles.submitted.push(version.title)
      }
      return version
    }),
  )

  versions.forEach(version => {
    const { decision, updated } = version
    if (moment(updated).isAfter(moment().subtract(7, 'days'))) {
      if (decision === 'accept') {
        articles.accepted.push(version.title)
      } else if (decision === 'reject') {
        articles.rejected.push(version.title)
      } else if (decision === 'publish') {
        articles.published.push(version.title)
      } else {
        articles.inTheWorks.push(version.title)
      }
    } else if (version.decision === 'revise' || !version.decision) {
      articles.inTheWorks.push(version.title)
    }
  })

  console.log(articles)
  notify('editorReport', articles)
})
