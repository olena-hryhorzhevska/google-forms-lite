import { Link, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader } from "../../shared/ui/Card";
import { Button } from "../../shared/ui/Button";
import { useGetFormQuery, useGetResponsesQuery } from "../../services/api";
import type {
  FormFull,
  ResponseAnswer,
  ResponseItem,
} from "../../services/api";
import styles from "./ResponsesPage.module.css";

type ErrorWithMessage = { message: string };

function buildQuestionMap(form: FormFull): Record<string, string> {
  const map: Record<string, string> = {};
  for (const q of form.questions) {
    map[q.id] = q.title;
  }
  return map;
}

function formatAnswer(a: ResponseAnswer): string {
  if (a.valueText && a.valueText.trim().length > 0) return a.valueText;
  if (a.valueDate && a.valueDate.trim().length > 0) return a.valueDate;
  if (a.valueOptions.length > 0) return a.valueOptions.join(", ");
  return "(no answer)";
}

export function ResponsesPage() {
  const params = useParams();
  const formId = params.id;

  const {
    data: form,
    isLoading: formLoading,
    isError: formIsError,
    error: formError,
  } = useGetFormQuery({ id: formId ?? "" }, { skip: !formId });

  const {
    data: responses,
    isLoading: respLoading,
    isError: respIsError,
    error: respError,
  } = useGetResponsesQuery({ formId: formId ?? "" }, { skip: !formId });

  const formErrorMessage =
    formIsError && formError && "message" in (formError as object)
      ? (formError as ErrorWithMessage).message
      : null;

  const respErrorMessage =
    respIsError && respError && "message" in (respError as object)
      ? (respError as ErrorWithMessage).message
      : null;

  if (!formId) return <div className={styles.container}>No form id</div>;

  if (formLoading || respLoading) {
    return <div className={styles.container}>Loading...</div>;
  }

  if (formErrorMessage) {
    return <div className={styles.container}>Error: {formErrorMessage}</div>;
  }

  if (!form) {
    return <div className={styles.container}>Form not found</div>;
  }

  if (respErrorMessage) {
    return <div className={styles.container}>Error: {respErrorMessage}</div>;
  }

  const list: ResponseItem[] = responses ?? [];
  const questionMap = buildQuestionMap(form);

  return (
    <div className={styles.container}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title}>Responses</h1>
          <div className={styles.subtitle}>
            {form.title} • {list.length} response(s)
          </div>
        </div>

        <div className={styles.actions}>
          <Link to={`/forms/${form.id}/fill`}>
            <Button variant="secondary">Fill Form</Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Back</Button>
          </Link>
        </div>
      </div>

      {list.length === 0 ? (
        <Card>
          <CardContent>
            <div className={styles.empty}>No responses yet.</div>
          </CardContent>
        </Card>
      ) : (
        <div className={styles.list}>
          {list.map((r, idx) => (
            <Card key={r.id}>
              <CardHeader>
                <div className={styles.cardTitle}>Response #{idx + 1}</div>
                <div className={styles.cardMeta}>
                  Submitted: {new Date(r.createdAt).toLocaleString()}
                </div>
              </CardHeader>

              <CardContent>
                <div className={styles.answers}>
                  {form.questions.map((q) => {
                    const answer = r.answers.find((a) => a.questionId === q.id);
                    const text = answer ? formatAnswer(answer) : "(no answer)";

                    return (
                      <div key={q.id} className={styles.answerRow}>
                        <div className={styles.qTitle}>
                          {questionMap[q.id] ?? "Question"}
                        </div>
                        <div className={styles.aValue}>{text}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
