import { gql } from '@apollo/client'

const LOGIN_USER = gql`
  mutation($input: LoginUserInput) {
    login(input: $input) {
      token
    }
  }
`

export default LOGIN_USER
