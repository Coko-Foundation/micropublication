module.exports = {
  parser: 'babel-eslint',
  env: {
    es6: true,
    browser: true,
  },
  extends: 'pubsweet',
  rules: {
    'import/no-extraneous-dependencies': [
      'error',
      {
        // devDependencies: ['client/.storybook/**', 'client/stories/**'],
        devDependencies: ['webpack/webpack.development.config.js'],
      },
    ],
  },
}
