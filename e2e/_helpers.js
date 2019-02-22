/* eslint-disable import/no-extraneous-dependencies */
import { ClientFunction, Selector } from 'testcafe'
import config from 'config'

// import { addUser, createTables } from '@pubsweet/db-manager'
// import start from 'pubsweet/src/startup/start'

const { baseUrl } = config['pubsweet-client']

const getLocation = ClientFunction(() => window.location.href)

const selectById = id => Selector(`[data-test-id="${id}"]`)

export { baseUrl, getLocation, selectById }
export { Selector } from 'testcafe'
export { ReactSelector } from 'testcafe-react-selectors'
