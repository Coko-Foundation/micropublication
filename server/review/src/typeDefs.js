const typeDefs = `
  extend type Query {
    userReviewsForArticle(articleVersionId: ID!, reviewerId: ID!): [Review],
    reviewsForArticle(articleVersionId: ID!): [ReviewForArticle],
  }

  extend type Mutation {
    createReview(input: CreateReviewInput!): ID!
    inviteReviewer(input: InviteReviewerInput!): ID!
    updateReview(id: ID!, input: UpdateReviewInput!): ID!
  }

  type Review {
    articleVersionId: ID
    content: String
    events: ReviewEvents
    id: ID!
    openAcknowledgement: Boolean
    recommendation: String
    reviewerId: ID
    status: ReviewStatus
  }

  type ReviewEvents {
    createdAt: String
    submittedAt: String
    updatedAt: String
  }

  type ReviewStatus {
    pending: Boolean
    submitted: Boolean
    version: Int
  }

  input CreateReviewInput {
    articleVersionId: ID!
    reviewerId: ID!
  }

  input InviteReviewerInput {
    manuscriptId: ID!
    reviewerId: ID!
  }

  input UpdateReviewInput {
    content: String
    openAcknowledgement: Boolean
    recommendation: String
    submit: Boolean
  }

  type ReviewerArticle {
    acknowledgements: String
    authors: [Author]
    comments: String
    created: String
    datatype: String
    funding: String
    geneExpression: GeneExpression
    id: ID
    image: File
    imageCaption: String
    methods: String
    patternDescription: String
    references: String
    reviewerStatus: String
    title: String
    updated: String
  }

  extend type DashboardArticles {
    reviewer: [ReviewerArticle]
  }

  type ReviewForArticle {
    articleVersionId: ID
    content: String
    events: ReviewEvents
    id: ID!
    openAcknowledgement: Boolean
    recommendation: String
    reviewer: User
    status: ReviewStatus
  }
`

module.exports = typeDefs
