import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type GraphQLRequest<V> = {
  query: string;
  variables?: V;
};

type GraphQLResponse<D> = {
  data?: D;
  errors?: Array<{ message: string }>;
};

export type QuestionType = "TEXT" | "MULTIPLE_CHOICE" | "CHECKBOX" | "DATE";

export type FormPreview = {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
};

export type Option = {
  id: string;
  label: string;
};

export type Question = {
  id: string;
  title: string;
  type: QuestionType;
  options: Option[];
};

export type FormFull = {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  questions: Question[];
};

export type OptionInput = {
  label: string;
};

export type QuestionInput = {
  title: string;
  type: QuestionType;
  options?: OptionInput[];
};

export type CreateFormArgs = {
  title: string;
  description?: string;
  questions?: QuestionInput[];
};

export type AnswerInput = {
  questionId: string;
  valueText?: string;
  valueDate?: string;
  valueOptions?: string[];
};

export type SubmitResponseArgs = {
  formId: string;
  answers?: AnswerInput[];
};

export type ResponseAnswer = {
  questionId: string;
  valueText?: string;
  valueDate?: string;
  valueOptions: string[];
};

export type ResponseItem = {
  id: string;
  formId: string;
  createdAt: string;
  answers: ResponseAnswer[];
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || "http://localhost:4000",
  }),
  tagTypes: ["Forms", "Responses"],
  endpoints: (builder) => ({
    getForms: builder.query<FormPreview[], void>({
      query: () => {
        const body: GraphQLRequest<undefined> = {
          query: `
            query {
              forms {
                id
                title
                description
                createdAt
              }
            }
          `,
        };

        return {
          url: "/graphql",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        };
      },
      transformResponse: (
        response: GraphQLResponse<{ forms: FormPreview[] }>
      ) => {
        if (response.errors && response.errors.length > 0) {
          throw new Error(response.errors[0].message);
        }
        return response.data?.forms ?? [];
      },
      providesTags: ["Forms"],
    }),

    getForm: builder.query<FormFull | null, { id: string }>({
      query: (variables) => {
        const body: GraphQLRequest<{ id: string }> = {
          query: `
            query GetForm($id: ID!) {
              form(id: $id) {
                id
                title
                description
                createdAt
                questions {
                  id
                  title
                  type
                  options {
                    id
                    label
                  }
                }
              }
            }
          `,
          variables,
        };

        return {
          url: "/graphql",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        };
      },
      transformResponse: (
        response: GraphQLResponse<{ form: FormFull | null }>
      ) => {
        if (response.errors && response.errors.length > 0) {
          throw new Error(response.errors[0].message);
        }
        return response.data?.form ?? null;
      },
      providesTags: (_res, _err, arg) => [{ type: "Forms", id: arg.id }],
    }),

    getResponses: builder.query<ResponseItem[], { formId: string }>({
      query: (variables) => {
        const body: GraphQLRequest<{ formId: string }> = {
          query: `
            query GetResponses($formId: ID!) {
              responses(formId: $formId) {
                id
                formId
                createdAt
                answers {
                  questionId
                  valueText
                  valueDate
                  valueOptions
                }
              }
            }
          `,
          variables,
        };

        return {
          url: "/graphql",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        };
      },
      transformResponse: (
        response: GraphQLResponse<{ responses: ResponseItem[] }>
      ) => {
        if (response.errors && response.errors.length > 0) {
          throw new Error(response.errors[0].message);
        }
        return response.data?.responses ?? [];
      },
      providesTags: (_res, _err, arg) => [
        { type: "Responses", id: arg.formId },
      ],
    }),

    createForm: builder.mutation<FormFull, CreateFormArgs>({
      query: (variables) => {
        const body: GraphQLRequest<CreateFormArgs> = {
          query: `
            mutation CreateForm($title: String!, $description: String, $questions: [QuestionInput!]) {
              createForm(title: $title, description: $description, questions: $questions) {
                id
                title
                description
                createdAt
                questions {
                  id
                  title
                  type
                  options {
                    id
                    label
                  }
                }
              }
            }
          `,
          variables,
        };

        return {
          url: "/graphql",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        };
      },
      transformResponse: (
        response: GraphQLResponse<{ createForm: FormFull }>
      ) => {
        if (response.errors && response.errors.length > 0) {
          throw new Error(response.errors[0].message);
        }
        const created = response.data?.createForm;
        if (!created) throw new Error("No createForm data returned");
        return created;
      },
      invalidatesTags: ["Forms"],
    }),

    submitResponse: builder.mutation<ResponseItem, SubmitResponseArgs>({
      query: (variables) => {
        const body: GraphQLRequest<SubmitResponseArgs> = {
          query: `
            mutation SubmitResponse($formId: ID!, $answers: [AnswerInput!]) {
              submitResponse(formId: $formId, answers: $answers) {
                id
                formId
                createdAt
                answers {
                  questionId
                  valueText
                  valueDate
                  valueOptions
                }
              }
            }
          `,
          variables,
        };

        return {
          url: "/graphql",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        };
      },
      transformResponse: (
        response: GraphQLResponse<{ submitResponse: ResponseItem }>
      ) => {
        if (response.errors && response.errors.length > 0) {
          throw new Error(response.errors[0].message);
        }
        const saved = response.data?.submitResponse;
        if (!saved) throw new Error("No submitResponse data returned");
        return saved;
      },
      invalidatesTags: (_res, _err, arg) => [
        { type: "Responses", id: arg.formId },
      ],
    }),
  }),
});

export const {
  useGetFormsQuery,
  useGetFormQuery,
  useGetResponsesQuery,
  useCreateFormMutation,
  useSubmitResponseMutation,
} = api;
