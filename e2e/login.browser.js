import {
  baseUrl,
  getLocation,
  login,
  ReactSelector,
  // setup,
  // startServer,
  // Selector,
} from './_helpers'

import { setup, startServer } from './helpers/setup'

const loginUrl = `${baseUrl}/login`
const dashboardUrl = `${baseUrl}/dashboard`

const loginPage = {
  url: loginUrl,
}

fixture.skip`Loging in and out`.page`${loginPage.url}`
  .before(startServer)
  .beforeEach(setup)

test('Successful login redirects user to dashboard', async t => {
  // const usernameField = Selector('form input[type="text"]')
  // const passwordField = Selector('form input[type="password"]')
  // const loginButton = Selector('form button')

  await login(t, 'testUser', 'testPassword')

  await t
    // .typeText(usernameField, 'testUser')
    // .typeText(passwordField, 'testPassword')
    // .click(loginButton)
    .expect(getLocation())
    .eql(dashboardUrl)
})

test('Logging out redirects user to login page', async t => {
  const logoutButton = ReactSelector('Appbar RightComponent Action')

  await t
    .click(logoutButton)
    .expect(getLocation())
    .eql(loginUrl)
})
