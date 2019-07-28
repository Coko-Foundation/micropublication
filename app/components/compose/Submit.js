/* eslint-disable react/prop-types */

import React from 'react'
import { adopt } from 'react-adopt'
import { withRouter } from 'react-router-dom'

import { getArticle, saveForm, updateArticle, uploadFile } from './pieces'
import { exportManuscriptToHTML } from '../../fetch/exportManuscript'

const mapper = {
  getArticle: props => getArticle(props),
  saveForm,
  updateArticle,
  uploadFile,
}

const mapProps = args => {
  const saveFormFunction = data =>
    args.saveForm.saveForm({ variables: { input: data } })

  const uploadFunction = file =>
    args.uploadFile.uploadFile({ variables: { file } })

  return {
    article: args.getArticle.data && args.getArticle.data.manuscript,
    exportManuscript: exportManuscriptToHTML,
    loading: args.getArticle.loading,
    saveForm: saveFormFunction,
    update: args.updateArticle.updateArticle,
    upload: uploadFunction,
  }
}

const Composed = adopt(mapper, mapProps)

const ComposedSubmit = props => {
  const { match, render, ...otherProps } = props
  const { id: articleId } = match.params

  return (
    <Composed articleId={articleId} {...otherProps}>
      {mappedProps => render({ articleId, ...mappedProps })}
    </Composed>
  )
}

export default withRouter(ComposedSubmit)
