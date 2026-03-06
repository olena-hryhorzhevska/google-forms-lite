import type { AnswerInput, QuestionInput } from "../store/types";
import { store } from "../store/store";

type QueryResolvers = {
  forms: () => ReturnType<typeof store.getForms>;
  form: (_: unknown, args: { id: string }) => ReturnType<typeof store.getForm>;
  responses: (
    _: unknown,
    args: { formId: string }
  ) => ReturnType<typeof store.getResponses>;
};

type MutationResolvers = {
  createForm: (
    _: unknown,
    args: { title: string; description?: string; questions?: QuestionInput[] }
  ) => ReturnType<typeof store.createForm>;

  submitResponse: (
    _: unknown,
    args: { formId: string; answers?: AnswerInput[] }
  ) => ReturnType<typeof store.submitResponse>;
};

export const resolvers: { Query: QueryResolvers; Mutation: MutationResolvers } =
  {
    Query: {
      forms: () => store.getForms(),
      form: (_: unknown, args: { id: string }) => store.getForm(args.id),
      responses: (_: unknown, args: { formId: string }) =>
        store.getResponses(args.formId),
    },

    Mutation: {
      createForm: (_: unknown, args) => {
        const input: {
          title: string;
          description?: string;
          questions?: QuestionInput[];
        } = {
          title: args.title,
        };

        if (args.description !== undefined) {
          input.description = args.description;
        }

        if (args.questions !== undefined) {
          input.questions = args.questions;
        }

        return store.createForm(input);
      },

      submitResponse: (_: unknown, args) => {
        const input: { formId: string; answers?: AnswerInput[] } = {
          formId: args.formId,
        };

        if (args.answers !== undefined) {
          input.answers = args.answers;
        }

        return store.submitResponse(input);
      },
    },
  };
