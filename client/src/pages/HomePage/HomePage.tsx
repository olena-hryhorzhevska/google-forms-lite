import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader } from "../../shared/ui/Card";
import { Button } from "../../shared/ui/Button";
import { useGetFormsQuery } from "../../services/api";
import styles from "./HomePage.module.css";

type ErrorWithMessage = { message: string };

export function HomePage() {
  const { data, isLoading, isError, error } = useGetFormsQuery();

  const errorMessage =
    isError && error && "message" in (error as object)
      ? (error as ErrorWithMessage).message
      : null;

  return (
    <div className={styles.container}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>Your forms</h1>
          <p className={styles.subtitle}>
            Create, share, and collect responses.
          </p>
        </div>

        <Link to="/forms/new">
          <Button>Create New Form</Button>
        </Link>
      </div>

      {isLoading ? <div>Loading...</div> : null}

      {errorMessage ? <div>Error: {errorMessage}</div> : null}

      {!isLoading && !errorMessage ? (
        <div className={styles.grid}>
          {(data ?? []).map((form) => (
            <Card key={form.id}>
              <CardHeader>
                <div className={styles.cardTitle}>{form.title}</div>
                {form.description ? (
                  <div className={styles.cardDesc}>{form.description}</div>
                ) : null}
              </CardHeader>

              <CardContent>
                <div className={styles.actions}>
                  <Link to={`/forms/${form.id}/fill`}>
                    <Button variant="primary">View Form</Button>
                  </Link>

                  <Link to={`/forms/${form.id}/responses`}>
                    <Button variant="secondary">View Responses</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
