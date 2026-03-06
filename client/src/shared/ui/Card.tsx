import type { PropsWithChildren } from "react";
import styles from "./Card.module.css";

type Props = PropsWithChildren<{
  className?: string;
}>;

export function Card({ className = "", children }: Props) {
  return <div className={[styles.card, className].join(" ")}>{children}</div>;
}

export function CardHeader({ className = "", children }: Props) {
  return <div className={[styles.header, className].join(" ")}>{children}</div>;
}

export function CardContent({ className = "", children }: Props) {
  return (
    <div className={[styles.content, className].join(" ")}>{children}</div>
  );
}
