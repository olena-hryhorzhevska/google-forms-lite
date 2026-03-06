import type {
  Answer,
  AnswerInput,
  Form,
  Question,
  QuestionInput,
  Response,
} from "./types";

type StoreState = {
  forms: Map<string, Form>;
  responsesByFormId: Map<string, Response[]>;
};

const state: StoreState = {
  forms: new Map<string, Form>(),
  responsesByFormId: new Map<string, Response[]>(),
};

function nowIso(): string {
  return new Date().toISOString();
}

function id(): string {
  return crypto.randomUUID();
}

function normalizeQuestions(inputs?: QuestionInput[]): Question[] {
  if (!inputs) return [];

  return inputs.map((q) => {
    const options =
      q.type === "MULTIPLE_CHOICE" || q.type === "CHECKBOX"
        ? (q.options ?? []).map((opt) => ({
            id: id(),
            label: opt.label,
          }))
        : [];

    return {
      id: id(),
      title: q.title,
      type: q.type,
      options,
    };
  });
}

function normalizeAnswers(inputs?: AnswerInput[]): Answer[] {
  if (!inputs) return [];

  return inputs.map((a) => {
    const answer: Answer = {
      questionId: a.questionId,
      valueOptions: a.valueOptions ?? [],
    };

    if (a.valueText !== undefined) {
      answer.valueText = a.valueText;
    }

    if (a.valueDate !== undefined) {
      answer.valueDate = a.valueDate;
    }

    return answer;
  });
}

export const store = {
  getForms(): Form[] {
    return Array.from(state.forms.values());
  },

  getForm(formId: string): Form | undefined {
    return state.forms.get(formId);
  },

  getResponses(formId: string): Response[] {
    return state.responsesByFormId.get(formId) ?? [];
  },

  createForm(input: {
    title: string;
    description?: string;
    questions?: QuestionInput[];
  }): Form {
    const newFormBase = {
      id: id(),
      title: input.title,
      questions: normalizeQuestions(input.questions),
      createdAt: nowIso(),
    };

    const newForm: Form =
      input.description !== undefined
        ? { ...newFormBase, description: input.description }
        : newFormBase;

    state.forms.set(newForm.id, newForm);

    if (!state.responsesByFormId.has(newForm.id)) {
      state.responsesByFormId.set(newForm.id, []);
    }

    return newForm;
  },

  submitResponse(input: { formId: string; answers?: AnswerInput[] }): Response {
    const form = state.forms.get(input.formId);
    if (!form) {
      throw new Error("Form not found");
    }

    const response: Response = {
      id: id(),
      formId: input.formId,
      answers: normalizeAnswers(input.answers),
      createdAt: nowIso(),
    };

    const existing = state.responsesByFormId.get(input.formId) ?? [];
    state.responsesByFormId.set(input.formId, [...existing, response]);

    return response;
  },
};
