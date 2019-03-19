/* eslint-disable import/no-extraneous-dependencies */
import { Selector } from 'testcafe'
import { ReactSelector } from 'testcafe-react-selectors'

import { baseUrl, getLocation, select } from './_helpers'
import { setup, startServer } from './helpers/setup'
import { author } from './helpers/roles'

// const loginUrl = `${baseUrl}/login`
const dashboardUrl = `${baseUrl}/dashboard`
const manuscriptBaseUrl = `${baseUrl}/article`

fixture`New submission`.page`${dashboardUrl}`
  .before(startServer)
  .beforeEach(setup)
// .before(setup)

test('Submit new manuscript', async t => {
  /* 
    From the dashboard, click on "new submission".
    This should take you to the submission form.
  */
  await t.useRole(author).navigateTo(dashboardUrl)
  const newSubmissionButton = Selector('[data-test-id="new-submission"]')

  await t
    .click(newSubmissionButton)
    .expect(getLocation())
    .contains(manuscriptBaseUrl)

  const manuscriptUrl = await getLocation()
  const manuscriptId = manuscriptUrl.split('/').pop()

  const authorItems = ReactSelector('AuthorSectionItem')
  const editButton = select(`edit-button-${manuscriptId}`)

  /* 
    If you go back to the dashboard, there should now be one manuscript.
    Clicking on edit, will take you back to the submission form for that
    manuscript.
  */
  await t
    .navigateTo(dashboardUrl)
    .expect(authorItems.count)
    .eql(1)
    .click(editButton)
    .expect(getLocation())
    .eql(manuscriptUrl)
})

test('Complete initial submission', async t => {
  // await t.setTestSpeed(0.5)
  await t.useRole(author)

  const newSubmissionButton = select('new-submission')
  await t.click(newSubmissionButton)

  // const authorInput = Selector(`[data-test-id="submitting-author"]`)
  // const authorInputName = authorInput.find(`[data-test-id="author-input-name"]`)

  // const autoCompleteList = Selector('.react-autosuggest__suggestions-container')
  // const firstAutoCompleteResult = autoCompleteList.find('li').nth(0)

  // const authorInputCredit = authorInput.find('.react-select__control')
  // const authorInputCreditOptions = authorInput
  //   .find('.react-select__option')
  //   .nth(0)

  // const authorInputAffiliations = authorInput.find(
  //   `[data-test-id="author-input-affiliations"]`,
  // )

  const email = Selector(`[data-test-id="email"]`)

  const coAuthors = Selector(`[data-test-id="co-authors"]`)

  // const coAuthorName = coAuthors.find(`[data-test-id="author-input-name"]`)
  const coAuthorInputCredit = coAuthors.find('.react-select__control')
  const coAuthorInputCreditOptions = coAuthors
    .find('.react-select__option')
    .nth(0)

  /* Author */
  // For some weird reason, the test doesn't work if you add name, then credit
  await t
    //   // author credit
    //   .click(authorInputCredit)
    //   .click(authorInputCreditOptions)
    //   // author name
    //   .typeText(authorInputName, 'john a')
    //   .click(firstAutoCompleteResult)
    // author affiliations
    // .typeText(authorInputAffiliations, 'random affiliations text')
    .typeText(email, 'john@example.com')

  /* Co-authors */
  await t
    // .typeText(coAuthorName, 'yan')
    // .click(firstAutoCompleteResult)
    .click(coAuthorInputCredit, { offsetX: 40, offsetY: 10 })
    .click(coAuthorInputCreditOptions)
})
