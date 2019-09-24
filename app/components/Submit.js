/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'
import { Toggle } from 'react-powerplug'
import { debounce, isEqual, omit } from 'lodash'

import { th } from '@pubsweet/ui-toolkit'
// import Authorize from 'pubsweet-client/src/helpers/AuthorizeWithGraphQL'
import Authorize from 'pubsweet-client/src/helpers/Authorize'

import ComposedSubmit from './compose/Submit'
import ReviewerPanel from './compose/ReviewerPanel'
import EditorPanel from './EditorPanel'
import SubmitForm from './form/SubmissionForm'
import Loading from './Loading'
import SubmissionForm from './SubmissionForm'
import { ArticlePreview } from './ui'
import {
  isEditableByAuthor,
  isFullSubmissionReady,
  isUnderRevision,
} from '../helpers/status'
import { SubmissionSuccessModal } from '../ui'
import { formValuesToData } from './formElements/helpers'

const SplitScreen = styled.div`
  display: flex;
  height: 100%;

  > div {
    overflow-y: auto;
  }

  > div:first-child {
    flex-grow: 1;
  }

  > div:last-child {
    border: ${th('borderWidth')} ${th('borderStyle')}
      ${th('colorBackgroundHue')};
    border-radius: ${th('borderRadius')};
    flex-basis: 50%;
    height: 100%;
    margin-left: ${th('gridUnit')};
    padding: ${th('gridUnit')};
  }
`

class AutoSave extends React.Component {
  // state = {
  //   isSaving: false,
  //   lastSaved: null,
  //   saveError: null,
  // }

  componentWillReceiveProps(nextProps, nextContext) {
    if (!isEqual(nextProps.values, this.props.values)) {
      // Make sure updates are not sent when the datatype is changed by the editor
      if (isEqual(nextProps.values.dataType, this.props.values.dataType)) {
        this.save()
      }
    }
  }

  save = debounce(() => {
    const { values } = this.props

    const toOmit = ['dataType', 'decisionLetter', 'status']
    if (!(values.image && values.image.name && values.image.url)) {
      toOmit.push('image')
    }
    const vals = omit(formValuesToData(values), toOmit)

    Promise.resolve(this.props.onSave(vals))
      .then(a => {
        // this.setState({
        //   isSaving: false,
        //   lastSaved: new Date(),
        // })
      })
      .catch(e => {
        // this.setState({
        //   isSaving: false,
        //   saveError: e,
        // })
      })
  }, 500)

  render() {
    // return this.props.render(this.state)
    return null
  }
}

const FormElement = props => {
  const { article, showModal, update, upload, saveForm } = props

  return (
    <SubmitForm
      article={article}
      showModal={showModal}
      update={update}
      upload={upload}
    >
      {formProps => (
        <div>
          <h1>Submit your article</h1>
          <SubmissionForm article={article} upload={upload} {...formProps} />
          <AutoSave onSave={saveForm} values={formProps.values} />
        </div>
      )}
    </SubmitForm>
  )
}

const Form = props => {
  const { article, saveForm, showModal, update, upload } = props
  const editableByAuthor = isEditableByAuthor(article.status)

  if (!editableByAuthor)
    return (
      <FormElement
        article={article}
        saveForm={saveForm}
        showModal={showModal}
        update={update}
        upload={upload}
      />
    )

  return (
    <Authorize object={article} operation="isAuthor">
      <FormElement
        article={article}
        saveForm={saveForm}
        showModal={showModal}
        update={update}
        upload={upload}
      />
    </Authorize>
  )
}

const Submit = props => {
  const { article, exportManuscript, loading, saveForm, update, upload } = props

  if (loading) return <Loading />
  const { status } = article
  const full = isFullSubmissionReady(status)
  const editableByAuthor = isEditableByAuthor(status)
  const underRevision = isUnderRevision(status)

  /*
    if not full:
    !iseditable and isglobal, show form
    editor will select datatype -> show form
    
    !iseditable and !isglobal
    author and you cannot edit -> show preview
    
    iseditable and isglobal
    initial -> cannot see
    post-datatype -> show preview
    
    iseditable and !isglobal
    author and you can edit -> show form
  */

  return (
    <Toggle initial={false}>
      {({ on, toggle }) => {
        const form = (
          <Form
            article={article}
            saveForm={saveForm}
            showModal={toggle}
            update={update}
            upload={upload}
          />
        )

        const preview = (
          <ArticlePreview
            article={article}
            exportManuscript={exportManuscript}
          />
        )

        let display = null

        if (!full || (full && underRevision)) {
          if (editableByAuthor) {
            display = (
              <Authorize
                object={article}
                operation="isGlobalAndNotAuthor"
                unauthorized={form}
              >
                {preview}
              </Authorize>
            )
          } else {
            display = (
              <Authorize
                object={article}
                operation="isGlobalAndNotAuthor"
                unauthorized={preview}
              >
                {form}
              </Authorize>
            )
          }
        }

        if (full && !underRevision) {
          display = (
            <Authorize
              object={article}
              operation="isGlobalOrAcceptedReviewerAndNotAuthor"
              unauthorized={preview}
            >
              <SplitScreen>
                <div>{preview}</div>
                <div>
                  <Authorize operation="isGlobal" unauthorized={null}>
                    <EditorPanel />
                  </Authorize>
                  <Authorize
                    object={article}
                    operation="isAcceptedReviewer"
                    unauthorized={null}
                  >
                    <ReviewerPanel />
                  </Authorize>
                </div>
              </SplitScreen>
            </Authorize>
          )
        }

        return (
          <React.Fragment>
            {display}
            <SubmissionSuccessModal isOpen={on} onRequestClose={toggle} />
          </React.Fragment>
        )
      }}
    </Toggle>
  )
}

const Composed = () => <ComposedSubmit render={Submit} />
export default Composed
