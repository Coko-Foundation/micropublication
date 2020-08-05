import React from 'react'
import { lorem, internet, name, random } from 'faker'
import { v4 as uuid } from 'uuid'
import { range } from 'lodash'

import CurationTool from '../../src/curationTool/CurationTool'

const entities = {
  PROTEIN: [{ value: 'UNC-59', modId: 'WBGene00006793' }],
  ANATOMY: [
    { value: 'pharynx', modId: 'WBbt:0003681' },
    { value: 'gonad', modId: 'WBbt:0005175' },
    { value: 'sex myoblast', modId: 'WBbt:0008373' },
    { value: 'distal tip cell', modId: 'WBbt:0006865' },
    { value: 'spermatheca', modId: 'WBbt:0005319' },
    { value: 'procorpus', modId: 'WBbt:0003713' },
    { value: 'embryonic cell', modId: 'WBbt:0007028' },
    { value: 'terminal bulb', modId: 'WBbt:0003732' },
    { value: 'sperm', modId: 'WBbt:0006798' },
    { value: 'buccal cavity', modId: 'WBbt:0005255' },
  ],
  EXPRTYPE: [
    { value: 'localization', modId: 'expression' },
    { value: 'antibody', modId: 'Antibody' },
    { value: 'expression', modId: 'expression' },
    { value: 'detected', modId: 'expression' },
  ],
  LIFESTAGE: [
    { value: 'L3', modId: 'WBls:0000035' },
    { value: 'L1', modId: 'WBls:0000024' },
    { value: 'L4', modId: 'WBls:0000038' },
    { value: 'embryo', modId: 'WBls:0000003' },
    { value: 'L2', modId: 'WBls:0000027' },
    { value: 'adult', modId: 'WBls:0000041' },
  ],
  GENE: [
    { value: 'unc-61', modId: 'WBGene00006795' },
    { value: 'unc-59', modId: 'WBGene00006793' },
  ],
  GENEONTOLOGY: [
    { value: 'cell', modId: 'GO:0005623' },
    { value: 'cleavage furrow', modId: 'GO:0032154' },
  ],
  VARIANT: [{ value: 'ttTi5605', modId: 'WBVar00254893' }],
  PHENOTERMS: [
    { value: 'L1-specific epitope', modId: 'WBPhenotype:0001677' },
    { value: 'chemosensory', modId: 'WBPhenotype:0001040' },
  ],
  ASSAYS: [
    { value: 'In situ Hybridization' },
    { value: 'Immunohistochemistry' },
    { value: 'Reporter gene' },
    { value: 'Western Blot' },
    { value: 'Northern blot' },
    { value: 'RT-PCR' },
  ],
  ANATOMY_FUNCTION_ASSAYS: [
    { value: 'Expression_mosaic' },
    { value: 'Genetic_mosaic' },
    { value: 'Laser_ablation' },
    { value: 'Optogenetic' },
    { value: 'Blastomere_isolation' },
    { value: 'Genetic_ablation' },
  ],
}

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
    phenotypeStatement: 'test',
    dateAssigned: Date.now(),
  },
]

const makeAuthors = amount =>
  range(amount).map(() => ({
    affiliations: ['University of Chicago', 'University of Michigan'],
    correspondingAuthor: random.boolean(),
    id: uuid(),
    equalContribution: random.boolean(),
    email: internet.email(),
    firstName: name.firstName(),
    lastName: name.lastName(),
  }))

const makeHTMLData = () => `<p>${lorem.sentences(8)}</p>`

const imageData = {
  name: 'sample',
  source: Image,
}

const version = {
  acknowledgements: lorem.sentences(4),
  authors: makeAuthors(2),
  comments: makeHTMLData(),
  dataType: 'noDatatype',
  description: makeHTMLData(),
  funding: lorem.words(3),
  image: imageData,
  imageCaption: lorem.sentences(8),
  imageTitle: lorem.sentences(1),
  laboratory: {
    name: lorem.words(3),
  },
  methods: makeHTMLData(),
  reagents: makeHTMLData(),
  references: range(3).map(() => ({
    reference: `<p>${lorem.sentences(2)}</p>`,
  })),
  suggestedReviewer: {
    name: `${name.firstName()} ${name.lastName()}`,
  },
  title: lorem.words(6),
}

const saveAnnotations = ann => console.log(ann)
const evidence = 'WBPaper00000000'

export const Base = () => (
  <CurationTool
    anatomyFuncAnnotations={anatomyFuncAnnotations}
    annotationsSaved={saveAnnotations}
    entities={entities}
    evidence={evidence}
    exprAnnotations={exprAnnotations}
    phenoAnnotations={phenoAnnotations}
    version={version}
  />
)

export default {
  component: CurationTool,
  title: 'CurationTool',
}
