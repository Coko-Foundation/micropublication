const clone = require('lodash/clone')
const config = require('config')
const crypto = require('crypto')
const querystring = require('querystring')
const moment = require('moment')
const nodemailer = require('nodemailer')
const { transaction } = require('objection')

const logger = require('@pubsweet/logger')
const {
  AuthorizationError,
  ConflictError,
  ValidationError,
} = require('@pubsweet/errors')
const { Identity, User } = require('@pubsweet/models')
const authentication = require('pubsweet-server/src/authentication')
const { auth } = require('../../services')

/* eslint-disable import/no-dynamic-require */
const mailerOptions = require(config.get('mailer.path'))

const currentUser = async (_, { input }, ctx) => {
  const userId = ctx.user
  if (!userId) throw new Error('Current User: No user id provided')

  const user = await User.findById(userId)

  const { createClientAuth } = auth
  user.auth = await createClientAuth(userId)
  return user
}

const login = async (_, { input }, ctx) => {
  const { username, password } = input
  let isValid = false
  let user

  try {
    user = await User.query().findOne({ username })
    isValid = await user.validPassword(password)
  } catch (err) {
    logger.debug(err)
  }

  if (!isValid) {
    throw new AuthorizationError('Wrong username or password.')
  }

  return {
    token: authentication.token.create(user),
    // user,
  }
}

const sendPasswordResetEmail = async (_, { username }, ctx) => {
  // // fail early if these configs are missing
  const baseUrl = config.get('pubsweet-server.baseUrl')
  const configSender = config.get('mailer.from')

  const pathToPage = config.has('password-reset.pathToPage')
    ? config.get('password-reset.pathToPage')
    : '/password-reset'
  const tokenLength = config.has('password-reset.token-length')
    ? config.get('password-reset.token-length')
    : 32

  const user = await User.query().findOne({ username })
  const identity = await Identity.query().findOne({
    isDefault: true,
    userId: user.id,
  })

  const resetToken = crypto.randomBytes(tokenLength).toString('hex')

  await user.$query().patch({
    passwordResetTimestamp: new Date(),
    passwordResetToken: resetToken,
  })

  const token = querystring.encode({
    token: resetToken,
    username,
  })

  const passwordResetURL = `${baseUrl}${pathToPage}?${token}`

  logger.info(`Sending password reset email to ${user.email}`)

  const options = mailerOptions
  const transport = nodemailer.createTransport(options.transport)

  const content = `
    <p>
      Follow the link below to reset your password in the microPublication
      platform.
    </p>
    <p><a href="${passwordResetURL}">Reset your password</a></p>
  `

  const mailData = {
    from: configSender,
    html: content,
    subject: 'microPublication | Password reset',
    text: `Reset your password: ${passwordResetURL}`,
    to: identity.email,
  }

  await transport.sendMail(mailData)

  return true
}

const resetPassword = async (_, { token, password }, ctx) => {
  const user = await User.query().findOne({ passwordResetToken: token })
  if (!user) throw new Error('Reset password: Token not found')

  if (
    moment()
      .subtract(24, 'hours')
      .isAfter(user.passwordResetTimestamp)
  ) {
    throw new ValidationError('Your token has expired')
  }

  await user.$query().patch({
    password,
    passwordResetTimestamp: null,
    passwordResetToken: null,
  })

  return user.id
}

/* eslint-disable-next-line consistent-return */
const signUp = async (_, { input }, ctx) => {
  const userInput = clone(input)
  const { email, givenNames, password, surname, username } = userInput

  const usernameExists = await User.query().findOne({ username })
  if (usernameExists) {
    logger.error('Sign up: Username already exists')
    throw new ConflictError('Username already exists')
  }

  const existingIdentity = await Identity.query().findOne({ email })

  if (existingIdentity) {
    const user = await User.query().findById(existingIdentity.userId)

    if (user.agreedTc) {
      logger.error('Sign up: A user with this email already exists')
      throw new ConflictError('A user with this email already exists')
    }

    // If not agreed to tc, user's been invited but is now signing up
    delete userInput.email

    const updatedUser = await User.query().patchAndFetchById(
      existingIdentity.userId,
      {
        ...userInput,
        agreedTc: true,
      },
    )

    return updatedUser
  }

  if (!existingIdentity) {
    try {
      let newUser
      const knex = User.knex()

      await transaction(knex, async trx => {
        newUser = await User.query(trx).insert({
          agreedTc: true,
          givenNames,
          password,
          surname,
          username,
        })

        await Identity.query(trx).insert({
          email,
          isConfirmed: false,
          isDefault: true,
          userId: newUser.id,
        })
      })

      return User.findById(newUser.id)
    } catch (e) {
      logger.error('Signup: User creation failed! Rolling back...', e)
    }
  }
}

// NO AUTH
const updatePassword = async (_, { input }, ctx) => {
  const userId = ctx.user
  const { currentPassword, newPassword } = input

  try {
    const u = await User.updatePassword(userId, currentPassword, newPassword)
    return u.id
  } catch (e) {
    throw new Error(e)
  }
}

// NO AUTH
const updatePersonalInformation = async (_, { input }, ctx) => {
  const userId = ctx.user
  const { givenNames, surname } = input

  return User.query().patchAndFetchById(userId, {
    givenNames,
    surname,
  })
}

// NO AUTH
const updateUsername = async (_, { input }, ctx) => {
  const userId = ctx.user
  const { username } = input

  return User.query().patchAndFetchById(userId, { username })
}

const users = async (_, __, ctx) => {
  const all = await User.query()
  const withIdentity = all.map(u => User.findById(u.id))
  return withIdentity
}

module.exports = {
  currentUser,
  login,
  resetPassword,
  sendPasswordResetEmail,
  signUp,
  updatePassword,
  updatePersonalInformation,
  updateUsername,
  users,
}
