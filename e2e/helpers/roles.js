/* eslint-disable import/no-extraneous-dependencies */
import config from 'config'
import { Role, Selector } from 'testcafe'

import userCredentials from './userCredentials'

const { baseUrl } = config['pubsweet-client']
const loginUrl = `${baseUrl}/login`

const makeRole = role =>
  Role(
    loginUrl,
    async t => {
      const usernameField = Selector('form input[type="text"]')
      const passwordField = Selector('form input[type="password"]')
      const loginButton = Selector('form button')

      const { username, password } = userCredentials[role]

      await t
        .typeText(usernameField, username)
        .typeText(passwordField, password)
        .click(loginButton)
    },
    { preserveUrl: true },
  )

const admin = makeRole('admin')
const author = makeRole('author')
const editor = makeRole('editor')
const reviewer = makeRole('reviewer')
const scienceOfficer = makeRole('scienceOfficer')

export { admin, author, editor, reviewer, scienceOfficer }
