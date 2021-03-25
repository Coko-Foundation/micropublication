import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { WBAutocomplete } from '@wormbase/graphical-curation/lib/autocomplete'

import { th } from '@pubsweet/ui-toolkit'
import GraphicalCuration from '@wormbase/graphical-curation'

// import '../../../node_modules/bootstrap/dist/css/bootstrap.min.css'

// import { v4 as uuid } from 'uuid'

import { Loader, PageHeader as DefaultPageHeader } from '../common'
import Split from '../split/Split'
import Manuscript from '../preview/Manuscript'

const PageWrapper = styled.div`
  height: 100%;
`

const PageHeader = styled(DefaultPageHeader)`
  margin-block-end: ${th('gridUnit')};
`

const StyledSplit = styled(Split)`
  max-height: calc(100% - (${th('gridUnit')} * 6));
`

const autocompleteObj = new WBAutocomplete(
  'http://tazendra.caltech.edu/~azurebrd/cgi-bin/forms/datatype_objects.cgi?action=autocompleteXHR&objectType=',
)

/*
const exprAnnotations = [
  {
    annotationId: uuid(),
    gene: { value: 'unc-61', modId: 'WBGene00006795' },
    whenExpressed: [{ value: 'L3', modId: 'WBls:0000035' }],
    assay: { value: 'In situ Hybridization' },
    evidence: '',
    whereExpressed: [{ value: 'pharynx', modId: 'WBbt:0003681' }],
    cellularComponent: [{ value: 'cell', modId: 'GO:0005623' }],
    dateAssigned: Date.now(),
  },
]

const anatomyFuncAnnotations = [
  {
    annotationId: uuid(),
    phenotype: {
      value: 'high_sodium_chloride_concentration_osmotic_avoidance_defective',
      modId: 'WBPhenotype:0001677',
    },
    gene: { value: 'unc-61', modId: 'WBGene00006795' },
    anatomyTerms: [
      {
        value: 'pharynx',
        modId: 'WBbt:0003681',
        options: { Insufficient: true, Unnecessary: false },
      },
    ],
    involved: 'not_involved',
    assay: { value: 'Blastomere Isolation' },
    evidence: 'WBPaper00045678',
    remark: '',
    noctuamodel: '',
    genotype: '',
    dateAssigned: Date.now(),
  },
]

const phenoAnnotations = [
  {
    annotationId: uuid(),
    object: { value: 'ttTi5605', modId: 'WBVar00254893' },
    phenotypeTerms: [
      { value: 'L1-specific epitope', modId: 'WBPhenotype:0001677' },
    ],
    anatomyTerms: [{ value: 'pharynx', modId: 'WBbt:0003681' }],
    lifeStages: [{ value: 'L3', modId: 'WBls:0000035' }],
    evidence: 'WBPaper00001254',
    phenotypeStatement: '',
    dateAssigned: Date.now(),
  },
]
*/

const CurationTool = props => {
  const {
    loading,
    entities,
    exprAnnotations,
    evidence,
    anatomyFuncAnnotations,
    phenoAnnotations,
    saveAnnotations,
    version,
  } = props

  if (loading) return <Loader />

  const top = <Manuscript version={version} />
  const bottom = (
    <GraphicalCuration
      anatomyFunctionAnnotations={anatomyFuncAnnotations}
      annotationsSaved={saveAnnotations}
      autocompleteObj={autocompleteObj}
      entities={entities}
      error={false}
      evidence={evidence}
      expressionAnnotations={exprAnnotations}
      loading={loading}
      phenotypeAnnotations={phenoAnnotations}
    />
  )

  return (
    <PageWrapper>
      <PageHeader>Curation Tool</PageHeader>
      <StyledSplit left={top} right={bottom} />
    </PageWrapper>
  )
}

CurationTool.propTypes = {
  /** Whether the data is still being fetched */
  loading: PropTypes.bool,
  /** Entities that appear in the manuscript, */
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
  evidence: PropTypes.string,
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
  /** Phenotype annotations */
  phenoAnnotations: PropTypes.arrayOf(
    PropTypes.shape({
      annotationId: PropTypes.uuid,
      object: PropTypes.shape({
        value: PropTypes.string,
        modId: PropTypes.string,
      }),
      phenotypeTerms: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string,
          modId: PropTypes.string,
        }),
      ),
      anatomyTerms: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string,
          modId: PropTypes.string,
        }),
      ),
      lifeStages: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string,
          modId: PropTypes.string,
        }),
      ),
      evidence: PropTypes.string,
      dateAssigned: PropTypes.nummber,
    }),
  ),
  saveAnnotations: PropTypes.func,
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
  evidence: '',
  anatomyFuncAnnotations: [],
  phenoAnnotations: [],
  saveAnnotations: null,
}

export default CurationTool
