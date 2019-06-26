#!/usr/bin/env node

const config = require('config')
const { dbExists, setupDb } = require('@pubsweet/db-manager')

const setup = async () => {
  console.log('YES')
  const exists = await dbExists()
  console.log('agains')

  if (!exists) {
    //   if (_.has(config, 'dbManager') {
    //       //if (config.has('dbManager')) {
    //     await setupDb(config.get('dbManager'))
    //   } else {
    //     throw new Error(
    //       'Setup database with "pubsweet setupdb" before starting app',
    //     )
    //  }
    console.log('nope')
    await setupDb(config.get('dbManager'))
  }
}

setup()
