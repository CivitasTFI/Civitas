import type { ReactNode, SubmitEventHandler } from "react";

export interface FormLayoutProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  onSubmit?: SubmitEventHandler<HTMLFormElement>;
}

export default function FormLayout(_props: FormLayoutProps) {
  return null;
}
