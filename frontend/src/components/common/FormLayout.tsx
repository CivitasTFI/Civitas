import { useId, type ReactNode, type SubmitEventHandler } from "react";
import "./FormLayout.css";

export interface FormLayoutProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  onSubmit?: SubmitEventHandler<HTMLFormElement>;
}

export default function FormLayout({
  title,
  children,
  actions,
  onSubmit,
}: FormLayoutProps) {
  const titleId = useId();

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    onSubmit?.(event);
  };

  return (
    <div className="form-layout">
      <h1 id={titleId}>{title}</h1>

      <form
        className="form-layout__form"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
      >
        <div className="form-layout__fields">{children}</div>
        {actions != null && (
          <div className="form-layout__actions">{actions}</div>
        )}
      </form>
    </div>
  );
}
