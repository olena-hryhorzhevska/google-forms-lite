export type QuestionType = "TEXT" | "MULTIPLE_CHOICE" | "CHECKBOX" | "DATE";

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

export type Form = {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  createdAt: string;
};

export type Answer = {
  questionId: string;
  valueText?: string;
  valueDate?: string;
  valueOptions: string[];
};

export type Response = {
  id: string;
  formId: string;
  answers: Answer[];
  createdAt: string;
};

export type OptionInput = {
  label: string;
};

export type QuestionInput = {
  title: string;
  type: QuestionType;
  options?: OptionInput[];
};

export type AnswerInput = {
  questionId: string;
  valueText?: string;
  valueDate?: string;
  valueOptions?: string[];
};
