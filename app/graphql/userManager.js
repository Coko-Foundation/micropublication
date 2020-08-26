import gql from 'graphql-tag'

const USER_MANAGER_DATA = gql`
  query UserManagerData {
    users {
      admin
      displayName
      email
      givenNames
      id
      orcid
      surname
      username
    }
  }
`

// eslint-disable-next-line import/prefer-default-export
export { USER_MANAGER_DATA }
