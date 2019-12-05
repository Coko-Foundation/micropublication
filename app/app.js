import 'regenerator-runtime/runtime'

import React from 'react'
import ReactDOM from 'react-dom'
import { hot } from 'react-hot-loader'

import { Root } from 'pubsweet-client'

import routes from './routes'
import theme from './theme'

const rootEl = document.getElementById('root')

ReactDOM.render(<Root routes={routes} theme={theme} />, rootEl)

export default hot(module)(Root)
