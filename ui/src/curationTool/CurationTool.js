import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import GraphicalCuration from '@wormbase/graphical-curation'

import { th } from '@pubsweet/ui-toolkit'

import '../../../node_modules/bootstrap/dist/css/bootstrap.min.css'

import { Loader, PageHeader as DefaultPageHeader } from '../common'
import HorizontalSplit from '../split/HorizontalSplit'
import Manuscript from '../preview/Manuscript'

const PageWrapper = styled.div`
  margin: 0 auto;
  max-width: 2000px;
`

const PageHeader = styled(DefaultPageHeader)`
  margin-block-end: ${th('gridUnit')};
`

const CurationTool = props => {
  const {
    loading,
    entities,
    exprAnnotations,
    anatomyFuncAnnotations,
    version,
  } = props

  if (loading) return <Loader />

  const saveAnnotations = ann => console.log(ann)

  const top = <Manuscript version={version} />

  const bottom = (
    <GraphicalCuration
      anatomyFunctionAnnotations={anatomyFuncAnnotations}
      autocompleteEndpointAnatomyTerms="http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=wbbt&userValue="
      autocompleteEndpointCellularComponents="http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=gocc&userValue="
      autocompleteEndpointGenes="http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=gene&userValue="
      autocompleteEndpointLifeStages="http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=wbls&userValue="
      autocompleteEndpointPhenotypes="http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=phenotype&userValue="
      autocompleteEndpointVariants="http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=variation&userValue="
      entities={entities}
      error={false}
      expressionAnnotations={exprAnnotations}
      expressionAnnotationsSaved={saveAnnotations}
      loading={loading}
    />
  )

  return (
    <PageWrapper>
      <PageHeader>Curation Tool</PageHeader>
      <HorizontalSplit bottom={top} top={bottom} />
    </PageWrapper>
  )
}

CurationTool.propTypes = {
  /** Whether the data is still being fetched */
  loading: PropTypes.bool,
  entities: PropTypes.shape({
    PROTEIN: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    ANATOMY: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    EXPRTYPE: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    LIFESTAGE: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, modId: PropTypes.string }),
    ),
    GENE: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    GENEONTOLOGY: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    VARIANT: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    PHENOTERMS: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    ASSAYS: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string, nodId: PropTypes.string }),
    ),
    ANATOMY_FUNCTION_ASSAYS: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string }),
    ),
  }).isRequired,
  /** Expression annotations */
  exprAnnotations: PropTypes.arrayOf(
    PropTypes.shape({
      annotationId: PropTypes.number,
      gene: PropTypes.shape({
        value: PropTypes.string,
        modId: PropTypes.string,
      }),
      whenExpreessed: PropTypes.arrayOf(
        PropTypes.shape({ value: PropTypes.string, modId: PropTypes.string }),
      ),
      assay: PropTypes.shape({ value: PropTypes.string }),
      evidence: PropTypes.string,
      whereExpreessed: PropTypes.arrayOf(
        PropTypes.shape({ value: PropTypes.string, modId: PropTypes.string }),
      ),
      dateAssigned: PropTypes.number,
    }),
  ),
  /** Anatomy functional annotations */
  anatomyFuncAnnotations: PropTypes.arrayOf(
    PropTypes.shape({
      annotationId: PropTypes.number,
      phenotype: PropTypes.shape({
        value: PropTypes.string,
        modId: PropTypes.string,
      }),
      gene: PropTypes.shape({
        value: PropTypes.string,
        modId: PropTypes.string,
      }),
      anatomyTerms: PropTypes.shape({
        value: PropTypes.string,
        modId: PropTypes.string,
        options: PropTypes.shape({
          Insufficient: PropTypes.bool,
          Unnecessary: PropTypes.bool,
        }),
      }),
      involved: PropTypes.string,
      assay: PropTypes.shape({ value: PropTypes.string }),
      evidence: PropTypes.string,
      remark: PropTypes.string,
      notuamodel: PropTypes.string,
      genotype: PropTypes.string,
      dateAssigned: PropTypes.number,
    }),
  ),
  /** Manuscript version */
  version: PropTypes.shape({
    acknowledgements: PropTypes.string,
    authors: PropTypes.arrayOf(
      PropTypes.shape({
        firstName: PropTypes.string,
        lastName: PropTypes.string,
        correspondingAuthor: PropTypes.bool,
        email: PropTypes.string,
      }),
    ),
    comments: PropTypes.string,
    dataType: PropTypes.string,
    funding: PropTypes.string,
    image: PropTypes.shape({
      name: PropTypes.string,
      url: PropTypes.string,
    }),
    imageTitle: PropTypes.string,
    imageCaption: PropTypes.string,
    laboratory: PropTypes.shape({
      name: PropTypes.string,
    }),
    methods: PropTypes.string,
    patternDescription: PropTypes.string,
    reagents: PropTypes.string,
    references: PropTypes.arrayOf(
      PropTypes.shape({
        reference: PropTypes.string,
      }),
    ),
    suggestedReviewer: PropTypes.shape({
      name: PropTypes.string,
    }),
    title: PropTypes.string,
  }).isRequired,
}

CurationTool.defaultProps = {
  loading: false,
  exprAnnotations: [],
  anatomyFuncAnnotations: [],
}

export default CurationTool
