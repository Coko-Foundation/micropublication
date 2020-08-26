import React from 'react'
import PropTypes from 'prop-types'

import { Accordion } from '../common'
import ValueList from '../editors/ValueList'

const UserSectionItem = props => {
  const {
    admin,
    displayName,
    email,
    givenNames,
    orcid,
    surname,
    username,
  } = props

  const isAdmin = admin ? 'Admin' : 'Not Admin'

  const data = [
    {
      label: 'Username',
      status: 'primary',
      value: username,
    },
    {
      label: 'Given Names',
      status: 'primary',
      value: givenNames,
    },
    {
      label: 'Surname',
      status: 'primary',
      value: surname,
    },
    {
      label: 'Admin',
      status: 'primary',
      value: isAdmin,
    },
    {
      label: 'E-Mail',
      status: 'primary',
      value: email,
    },
    {
      label: 'ORCiD',
      status: 'primary',
      value: orcid,
    },
  ]

  return (
    <Accordion label={displayName}>
      <ValueList data={data} />
    </Accordion>
  )
}

UserSectionItem.propTypes = {
  admin: PropTypes.bool.isRequired,
  email: PropTypes.string.isRequired,
  displayName: PropTypes.string.isRequired,
  givenNames: PropTypes.string,
  orcid: PropTypes.string,
  surname: PropTypes.string,
  username: PropTypes.string,
}

UserSectionItem.defaultProps = {
  givenNames: '',
  orcid: '',
  surname: '',
  username: '',
}

export default UserSectionItem
