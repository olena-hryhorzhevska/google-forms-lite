import { useState } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader } from "../../shared/ui/Card";
import { Button } from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { useGetFormQuery, useSubmitResponseMutation } from "../../services/api";
import type { FormFull, Question } from "../../services/api";
import styles from "./FillFormPage.module.css";

import {
  buildInitialDraft,
  setRadioValue,
  setTextAnswer,
  toggleCheckboxValue,
  toAnswerInputs,
  tomorrowIsoDate,
  validateDraft,
  type DraftAnswers,
  type ValidationErrors,
} from "../../services/formFiller";

type ErrorWithMessage = { message: string };

export function FillFormPage() {
  const params = useParams();
  const formId = params.id;

  const {
    data: form,
    isLoading,
    isError,
    error,
  } = useGetFormQuery({ id: formId ?? "" }, { skip: !formId });

  const errorMessage =
    isError && error && "message" in (error as object)
      ? (error as ErrorWithMessage).message
      : null;

  if (!formId) return <div className={styles.container}>No form id</div>;
  if (isLoading) return <div className={styles.container}>Loading...</div>;
  if (errorMessage)
    return <div className={styles.container}>Error: {errorMessage}</div>;
  if (!form) return <div className={styles.container}>Form not found</div>;

  return <FillFormInner key={form.id} form={form} />;
}

type FillFormInnerProps = {
  form: FormFull;
};

function FillFormInner({ form }: FillFormInnerProps) {
  const [submitResponse, submitState] = useSubmitResponseMutation();

  const [draft, setDraft] = useState<DraftAnswers>(() =>
    buildInitialDraft(form)
  );
  const [submitted, setSubmitted] = useState<boolean>(false);

  const errors: ValidationErrors = validateDraft(form, draft);
  const hasErrors = Object.keys(errors).length > 0;

  const onSubmit = async () => {
    try {
      const answers = toAnswerInputs(form, draft);
      await submitResponse({ formId: form.id, answers }).unwrap();

      setDraft(buildInitialDraft(form));
      setSubmitted(true);
    } catch (e) {
      console.error(e);
    }
  };

  const minDate = tomorrowIsoDate();

  return (
    <div className={styles.container}>
      <div className={styles.head}>
        <h1 className={styles.pageTitle}>Fill form</h1>
        <div className={styles.meta}>Form ID: {form.id}</div>
      </div>

      <Card>
        <CardHeader>
          <div className={styles.formTitle}>{form.title}</div>
          {form.description ? (
            <div className={styles.formDesc}>{form.description}</div>
          ) : null}
        </CardHeader>

        <CardContent>
          <div className={styles.list}>
            {form.questions.map((q) => (
              <QuestionBlock
                key={q.id}
                question={q}
                value={draft[q.id]}
                errorText={errors[q.id]}
                minDate={minDate}
                onTextChange={(val) => {
                  setSubmitted(false);
                  setDraft((prev) => setTextAnswer(prev, q.id, val));
                }}
                onRadioChange={(label) => {
                  setSubmitted(false);
                  setDraft((prev) => setRadioValue(prev, q.id, label));
                }}
                onCheckboxToggle={(label) => {
                  setSubmitted(false);
                  setDraft((prev) => toggleCheckboxValue(prev, q.id, label));
                }}
              />
            ))}
          </div>

          <div className={styles.footer}>
            <Button
              disabled={hasErrors || submitState.isLoading}
              onClick={onSubmit}
            >
              {submitState.isLoading ? "Submitting..." : "Submit"}
            </Button>

            {hasErrors ? (
              <div className={styles.hint}>
                Please fix required fields to submit.
              </div>
            ) : null}

            {submitted ? (
              <div className={styles.success}>Form submitted successfully!</div>
            ) : null}

            {submitState.isError ? (
              <div className={styles.error}>Error submitting</div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

type QuestionBlockProps = {
  question: Question;
  value: string | string[] | undefined;
  errorText?: string;
  minDate: string;
  onTextChange: (val: string) => void;
  onRadioChange: (label: string) => void;
  onCheckboxToggle: (label: string) => void;
};

function QuestionBlock(props: QuestionBlockProps) {
  const q = props.question;
  const hasError = Boolean(props.errorText);

  return (
    <div className={styles.qBlock}>
      <div className={styles.qTitle}>
        <span>{q.title}</span>
        <span className={styles.req}>Required</span>
      </div>

      {q.type === "TEXT" ? (
        <div className={styles.control}>
          <div className={styles.label}>Your answer</div>
          <Input
            value={typeof props.value === "string" ? props.value : ""}
            onChange={(e) => props.onTextChange(e.target.value)}
            placeholder="Type here..."
            aria-invalid={hasError}
          />
          {hasError ? (
            <div className={styles.fieldError}>{props.errorText}</div>
          ) : null}
        </div>
      ) : null}

      {q.type === "DATE" ? (
        <div className={styles.control}>
          <div className={styles.label}>Pick a date</div>
          <Input
            type="date"
            min={props.minDate}
            value={typeof props.value === "string" ? props.value : ""}
            onChange={(e) => props.onTextChange(e.target.value)}
            aria-invalid={hasError}
          />
          <div className={styles.hintSmall}>
            Earliest allowed date: {props.minDate}
          </div>
          {hasError ? (
            <div className={styles.fieldError}>{props.errorText}</div>
          ) : null}
        </div>
      ) : null}

      {q.type === "MULTIPLE_CHOICE" ? (
        <div className={styles.control}>
          {q.options.map((opt) => {
            const checked =
              typeof props.value === "string"
                ? props.value === opt.label
                : false;

            return (
              <label key={opt.id} className={styles.choiceRow}>
                <input
                  type="radio"
                  name={q.id}
                  checked={checked}
                  onChange={() => props.onRadioChange(opt.label)}
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
          {hasError ? (
            <div className={styles.fieldError}>{props.errorText}</div>
          ) : null}
        </div>
      ) : null}

      {q.type === "CHECKBOX" ? (
        <div className={styles.control}>
          {q.options.map((opt) => {
            const list = Array.isArray(props.value) ? props.value : [];
            const checked = list.includes(opt.label);

            return (
              <label key={opt.id} className={styles.choiceRow}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => props.onCheckboxToggle(opt.label)}
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
          {hasError ? (
            <div className={styles.fieldError}>{props.errorText}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
