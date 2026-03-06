import type { TextareaHTMLAttributes } from "react";
import styles from "./TextArea.module.css";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function TextArea({ className = "", ...props }: Props) {
  return (
    <textarea {...props} className={[styles.textarea, className].join(" ")} />
  );
}
