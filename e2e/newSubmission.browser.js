/* eslint-disable import/no-extraneous-dependencies */
import { Selector } from 'testcafe'
import { ReactSelector } from 'testcafe-react-selectors'

import { baseUrl, getLocation, selectById } from './_helpers'
import { setup, startServer } from './helpers/setup'
import { author } from './helpers/roles'

const loginUrl = `${baseUrl}/login`
const dashboardUrl = `${baseUrl}/dashboard`
const manuscriptBaseUrl = `${baseUrl}/article`

fixture`New submission`.page`${loginUrl}`.before(startServer).beforeEach(setup)

test('Submit new manuscript', async t => {
  await t.useRole(author).navigateTo(dashboardUrl)

  const newSubmissionButton = Selector('[data-test-id="new-submission"]')

  await t
    .click(newSubmissionButton)
    .expect(getLocation())
    .contains(manuscriptBaseUrl)

  const manuscriptUrl = await getLocation()
  const manuscriptId = manuscriptUrl.split('/').pop()

  const authorItems = ReactSelector('AuthorSectionItem')
  const editButton = selectById(`edit-button-${manuscriptId}`)

  await t
    .navigateTo(dashboardUrl)
    .expect(authorItems.count)
    .eql(1)
    .click(editButton)
    .expect(getLocation())
    .eql(manuscriptUrl)
})
