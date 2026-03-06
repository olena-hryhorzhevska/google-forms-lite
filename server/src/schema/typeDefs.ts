export const typeDefs = `
  enum QuestionType {
    TEXT
    MULTIPLE_CHOICE
    CHECKBOX
    DATE
  }

  type Option {
    id: ID!
    label: String!
  }

  type Question {
    id: ID!
    title: String!
    type: QuestionType!
    options: [Option!]!
  }

  type Form {
    id: ID!
    title: String!
    description: String
    questions: [Question!]!
    createdAt: String!
  }

  type Answer {
    questionId: ID!
    valueText: String
    valueDate: String
    valueOptions: [String!]!
  }

  type Response {
    id: ID!
    formId: ID!
    answers: [Answer!]!
    createdAt: String!
  }

  input OptionInput {
    label: String!
  }

  input QuestionInput {
    title: String!
    type: QuestionType!
    options: [OptionInput!]
  }

  input AnswerInput {
    questionId: ID!
    valueText: String
    valueDate: String
    valueOptions: [String!]
  }

  type Query {
    forms: [Form!]!
    form(id: ID!): Form
    responses(formId: ID!): [Response!]!
  }

  type Mutation {
    createForm(
      title: String!
      description: String
      questions: [QuestionInput!]
    ): Form!

    submitResponse(formId: ID!, answers: [AnswerInput!]): Response!
  }
`;
