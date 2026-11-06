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
        className="rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
      >
        <div
          className="grid gap-5 [&>*]:min-w-0
            [&_label]:grid [&_label]:gap-2 [&_label]:font-medium
            [&_input:is([type=checkbox],[type=radio],[type=hidden])]:[font:revert]
            [&_input:is([type=checkbox],[type=radio],[type=hidden])]:[color:revert]
            [&_input:is([type=checkbox],[type=radio],[type=hidden])]:[margin:revert]
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:box-border
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:w-full
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:min-w-0
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:rounded-md
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:border
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:border-solid
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:border-civitas-control-border
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:bg-white
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:px-3
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:py-2.5
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:text-inherit
            [&_:is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea)]:[font:inherit]
            [&_textarea]:min-h-32 [&_textarea]:resize-y
            [&_:is(input,select,textarea):focus-visible]:outline-2
            [&_:is(input,select,textarea):focus-visible]:outline-solid
            [&_:is(input,select,textarea):focus-visible]:outline-offset-[3px]
            [&_:is(input,select,textarea):focus-visible]:outline-civitas-accent"
        >
          {children}
        </div>
        {actions != null && (
          <div
            className="mt-6 flex flex-wrap justify-end gap-3 border-0 border-t border-solid border-civitas-border pt-6
              [&_button]:cursor-pointer [&_button]:rounded-md [&_button]:border [&_button]:border-solid
              [&_button]:border-civitas-control-border [&_button]:bg-white [&_button]:px-3.5 [&_button]:py-2.5
              [&_button]:text-civitas-text-secondary [&_button]:[font:inherit]
              [&_button[type=submit]]:border-civitas-accent [&_button[type=submit]]:bg-civitas-accent
              [&_button[type=submit]]:text-white
              [&_:is(button,a):focus-visible]:outline-2 [&_:is(button,a):focus-visible]:outline-solid
              [&_:is(button,a):focus-visible]:outline-offset-[3px]
              [&_:is(button,a):focus-visible]:outline-civitas-accent"
          >
            {actions}
          </div>
        )}
      </form>
    </div>
  );
}
