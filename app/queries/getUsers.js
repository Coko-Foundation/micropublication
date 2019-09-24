import gql from 'graphql-tag'

const GET_USERS = gql`
  query GetUsers {
    users {
      admin
      id
      displayName
      username
    }
  }
`

export default GET_USERS
