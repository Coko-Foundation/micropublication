/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/prop-types */

import React from 'react'
import styled, { css } from 'styled-components'
import { get } from 'lodash'

import { th } from '@pubsweet/ui-toolkit'
// import { AbstractEditor } from '../../xpubEdit'
import { AbstractEditor } from '../../../app/xpubEdit'

// TO DO -- extract Labels from TextField
const Label = styled.label`
  display: block;
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
`

const readOnlyStyles = css`
  background: ${th('colorBackgroundHue')};
  cursor: not-allowed;
`

const Editor = styled(AbstractEditor)`
  border-color: ${th('colorBorder')};
  border-radius: ${th('borderRadius')};
  font-family: ${th('fontInterface')};
  padding: ${th('gridUnit')} calc(${th('gridUnit')} / 2);

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${props => props.readonly && readOnlyStyles};
`

const menuBorder = css`
  border: 1px solid ${th('colorBorder')};
  border-bottom: 0;
`

const menuStyles = css`
  font-size: ${th('fontSizeBaseSmall')};
  margin: ${th('gridUnit')} 0 0 0;

  ${props => !props.readOnly && menuBorder};
`

const Wrapper = styled.div`
  width: 600px;

  > div > div:first-child {
    margin: ${th('gridUnit')} 0 0 0;

    ${props => (props.bold || props.italic) && menuStyles};
  }
`

const Error = styled.span`
  color: ${th('colorError')};
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  padding-left: ${th('gridUnit')};
`

const TextEditor = props => {
  const {
    className,
    error,
    label,
    name,
    placeholder,
    readOnly,
    required,
    setFieldValue,
    setFieldTouched,
    touched,
    value,
    // editor props
    bold,
    createtable,
    heading,
    italic,
    link,
    smallcaps,
    subscript,
    superscript,
    table,
    underline,
  } = props

  const handleChange = newValue => {
    setFieldValue(name, newValue)
  }

  const handleBlur = e => {
    setFieldTouched(name, true)
  }

  const touchedThis = get(touched, name)

  return (
    <Wrapper className={className} {...props}>
      {label && (
        <Label>
          {`${label}${required ? ' *' : ''}`}{' '}
          {touchedThis && error && <Error>{error}</Error>}
        </Label>
      )}

      <Editor
        bold={bold || false}
        className={className}
        createtable={createtable || false}
        debounceDelay={0}
        heading={heading || false}
        italic={italic || false}
        link={link || false}
        onBlur={handleBlur}
        onChange={handleChange}
        placeholder={placeholder}
        readonly={readOnly}
        // {...props}
        smallcaps={smallcaps || false}
        subscript={subscript || false}
        superscript={superscript || false}
        table={table || false}
        underline={underline || false}
        value={value || ''}
      />
    </Wrapper>
  )
}

export default TextEditor
