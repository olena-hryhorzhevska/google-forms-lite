import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader } from "../../shared/ui/Card";
import { Input } from "../../shared/ui/Input";
import { TextArea } from "../../shared/ui/TextArea";
import { Button } from "../../shared/ui/Button";
import { useCreateFormMutation } from "../../services/api";
import type { QuestionInput, QuestionType } from "../../services/api";
import styles from "./NewFormPage.module.css";

type OptionDraft = { id: string; label: string };

type QuestionDraft = {
  id: string;
  title: string;
  type: QuestionType;
  options: OptionDraft[];
};

type ErrorWithMessage = { message: string };

function uid(): string {
  return crypto.randomUUID();
}

export function NewFormPage() {
  const navigate = useNavigate();
  const [createForm, { isLoading, isError, error }] = useCreateFormMutation();

  const [title, setTitle] = useState<string>("Untitled form");
  const [description, setDescription] = useState<string>("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([
    { id: uid(), title: "Your name", type: "TEXT", options: [] },
  ]);

  const canSave = (): boolean => {
    if (title.trim().length === 0) return false;
    if (questions.length === 0) return false;
    return true;
  };

  const addQuestion = (type: QuestionType) => {
    const newQuestion: QuestionDraft = {
      id: uid(),
      title: type === "DATE" ? "Pick a date" : "New question",
      type,
      options:
        type === "MULTIPLE_CHOICE" || type === "CHECKBOX"
          ? [{ id: uid(), label: "Option 1" }]
          : [],
    };

    setQuestions((prev) => [...prev, newQuestion]);
  };

  const removeQuestion = (questionId: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
  };

  const updateQuestionTitle = (questionId: string, value: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, title: value } : q))
    );
  };

  const updateOptionLabel = (
    questionId: string,
    optionId: string,
    value: string
  ) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.map((opt) =>
            opt.id === optionId ? { ...opt, label: value } : opt
          ),
        };
      })
    );
  };

  const deleteOption = (questionId: string, optionId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.filter((opt) => opt.id !== optionId),
        };
      })
    );
  };

  const addOption = (questionId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        const nextNumber = q.options.length + 1;
        return {
          ...q,
          options: [...q.options, { id: uid(), label: `Option ${nextNumber}` }],
        };
      })
    );
  };

  const buildQuestionInputs = (): QuestionInput[] => {
    return questions.map((q) => {
      if (q.type === "MULTIPLE_CHOICE" || q.type === "CHECKBOX") {
        return {
          title: q.title,
          type: q.type,
          options: q.options.map((opt) => ({ label: opt.label })),
        };
      }

      return {
        title: q.title,
        type: q.type,
      };
    });
  };

  const errorMessage =
    isError && error && "message" in (error as object)
      ? (error as ErrorWithMessage).message
      : null;

  return (
    <div className={styles.container}>
      <div className={styles.pageHead}>
        <h1 className={styles.title}>Create a new form</h1>
        <p className={styles.subtitle}>
          Build questions, then save it to share.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className={styles.sectionTitle}>Form details</div>
        </CardHeader>
        <CardContent>
          <div className={styles.field}>
            <div className={styles.label}>Title</div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className={styles.field}>
            <div className={styles.label}>Description</div>
            <TextArea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional"
            />
          </div>
        </CardContent>
      </Card>

      <div className={styles.toolbar}>
        <Button variant="secondary" onClick={() => addQuestion("TEXT")}>
          Add Text
        </Button>
        <Button
          variant="secondary"
          onClick={() => addQuestion("MULTIPLE_CHOICE")}
        >
          Add Multiple Choice
        </Button>
        <Button variant="secondary" onClick={() => addQuestion("CHECKBOX")}>
          Add Checkboxes
        </Button>
        <Button variant="secondary" onClick={() => addQuestion("DATE")}>
          Add Date
        </Button>
      </div>

      <div className={styles.list}>
        {questions.map((q, idx) => (
          <Card key={q.id}>
            <CardHeader>
              <div className={styles.questionTop}>
                <div className={styles.questionTitle}>
                  Q{idx + 1}. {q.type.replace("_", " ").toLowerCase()}
                </div>

                <Button variant="ghost" onClick={() => removeQuestion(q.id)}>
                  Remove
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <div className={styles.field}>
                <div className={styles.label}>Question</div>
                <Input
                  value={q.title}
                  onChange={(e) => updateQuestionTitle(q.id, e.target.value)}
                />
              </div>

              {q.type === "MULTIPLE_CHOICE" || q.type === "CHECKBOX" ? (
                <div className={styles.options}>
                  <div className={styles.label}>Options</div>

                  {q.options.map((opt) => (
                    <div key={opt.id} className={styles.optionRow}>
                      <Input
                        value={opt.label}
                        onChange={(e) =>
                          updateOptionLabel(q.id, opt.id, e.target.value)
                        }
                      />
                      <Button
                        variant="secondary"
                        onClick={() => deleteOption(q.id, opt.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  ))}

                  <Button variant="secondary" onClick={() => addOption(q.id)}>
                    Add option
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className={styles.saveBlock}>
        <Button
          disabled={!canSave() || isLoading}
          onClick={async () => {
            try {
              await createForm({
                title: title.trim(),
                description:
                  description.trim().length > 0
                    ? description.trim()
                    : undefined,
                questions: buildQuestionInputs(),
              }).unwrap();

              navigate("/");
            } catch (e) {
              console.error(e);
            }
          }}
        >
          {isLoading ? "Saving..." : "Save form"}
        </Button>

        {errorMessage ? (
          <div className={styles.hint}>Error: {errorMessage}</div>
        ) : null}
      </div>
    </div>
  );
}
