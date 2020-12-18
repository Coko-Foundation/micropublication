import React from 'react'

import InfoModal from './InfoModal'

const CategoryDescriptions = props => (
  <InfoModal
    headerText="category descriptions"
    justifyText
    size="medium"
    {...props}
  >
    {
      <div>
        <p>
          <b>Phenotype Data:</b> Your paper presents any data concerning the
          manifestation of a genes function such as the characterization of an
          organism containing an alteration of the gene that affects its copy
          number or gene product.
        </p>
        <p>
          <b>Expression Data:</b> Your paper presents data concerning the
          spatial or temporal expression of a gene under normal conditions,
          studied on a gene by gene basis. Gene expression can be assayed by
          many different methods such as through the analysis of transgenic
          reporter fusions or immunohistochemistry.
        </p>
        <p>
          <b>Genotype Data:</b> Your paper contains sequence information for a
          specific allele or locus.
        </p>
        <p>
          <b>Genetic Screens:</b> Your paper focuses on identifying and
          selecting animals with a phenotype of interest among a mutagenized
          population.
        </p>
        <p>
          <b>Interaction Data:</b> Your paper contains data analyzing a possible
          influence one gene may have on the function of another, or on a
          physical interaction between a gene and a gene product
          (protein-protein, DNA protein, RNA protein).
        </p>

        <p>
          <b>Methods:</b> Your paper describes a new experimental or analysis
          technique used to study a given process.
        </p>
        <p>
          <b>Software:</b> Your paper describes a computer program or algorithm
          developed for the analysis or generation of data.
        </p>
        <p>
          <b>Database Updates:</b> Your paper describes a new knowledge or data
          repository, novel features or tools in an existing database, or
          updates to a database such as any new coverage of data.
        </p>
        <p>
          <b>Electrophysiology Data:</b> You paper contains electrophysiological
          data such as measurements of the electrical activity of neurons or
          measurements of voltage changes or electric currents in electrogenic
          proteins, e.g. transporters or ion channels.
        </p>
        <p>
          <b>Model of Human Disease:</b> The paper describes an experimental
          model for a specific human disease (e.g., Parkinson’s disease) for
          example through the study of a gene/allele or strain that
          recapitulates disease phenotype(s) and provides insight into disease
          pathogenesis.
        </p>
        <p>
          <b>Phylogenetic Data:</b> Your paper describes evidence for the
          evolutionary standing of a species or group of species with respect to
          lines of descent.
        </p>
        <p>
          <b>Protein Modification:</b> Your paper describes post-translational
          modifications of gene products following protein biosynthesis.
        </p>
        <p>
          <b>Science and Society:</b> Your paper describes topics that are of
          general interest to the wider science community and do not focus on
          specific data types that are typically curated in science
          knowledgebases.
        </p>
      </div>
    }
  </InfoModal>
)

export default CategoryDescriptions
