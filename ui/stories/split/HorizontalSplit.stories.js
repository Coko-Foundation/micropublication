/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import HorizontalSplit from '../../src/split/HorizontalSplit'

const StyledInnerComp = styled.div`
  align-items: center;
  background: ${th('colorBackground')};
  color: ${th('colorPrimary')};
  display: flex;
  height: 100%;
  justify-content: center;
`

const InnerComp = ({ text }) => (
  <StyledInnerComp>
    <span>{text}</span>
  </StyledInnerComp>
)

const Top = <InnerComp text="top" />
const Bottom = <InnerComp text="bottom" />

export const Base = () => <HorizontalSplit bottom={Bottom} top={Top} />

export const SplitAtThreeQuarters = () => (
  <HorizontalSplit bottom={Bottom} splitOn={75} top={Top} />
)

export default {
  component: HorizontalSplit,
  title: 'Article/HorizonalSplit',
}
