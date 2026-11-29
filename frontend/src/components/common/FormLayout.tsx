import { useId, type ReactNode, type SubmitEventHandler } from "react";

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
    <div className="min-w-0 max-w-[760px]">
      <h1 id={titleId} className="m-0 mb-6 wrap-anywhere">{title}</h1>

      <form
        className="civitas-panel p-4 sm:p-6"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
      >
        <div
          className="civitas-fields grid gap-5 [&>*]:min-w-0 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_label]:font-medium"
        >
          {children}
        </div>
        {actions != null && (
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-civitas-border pt-6">
            {actions}
          </div>
        )}
      </form>
    </div>
  );
}
