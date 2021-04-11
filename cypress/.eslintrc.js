module.exports = {
  env: {
    'cypress/globals': true,
  },
  extends: ['plugin:cypress/recommended'],
  plugins: ['cypress'],
  rules: {
    'jest/expect-expect': 0,
    'jest/valid-expect': 0,
    'jest/valid-expect-in-promise': 0,
  },
}
