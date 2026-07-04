import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

const fieldBase =
  'w-full rounded-xl border border-[var(--surface-border)] bg-[var(--surface-bg)] px-4 py-3 text-sm text-[var(--surface-text)] placeholder:text-[var(--surface-muted)] transition-colors font-body';

interface FieldWrapperProps {
  label?: string;
  error?: string;
  children: ReactNode;
  htmlFor: string;
}

function FieldWrapper({ label, error, children, htmlFor }: FieldWrapperProps) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-bold text-[var(--surface-text)]">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className, id, ...rest }, ref) => {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} htmlFor={fieldId}>
      <input
        id={fieldId}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={clsx(fieldBase, error && 'border-red-500', className)}
        {...rest}
      />
    </FieldWrapper>
  );
});
Input.displayName = 'Input';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(({ label, error, className, id, ...rest }, ref) => {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} htmlFor={fieldId}>
      <textarea
        id={fieldId}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={clsx(fieldBase, 'resize-y', error && 'border-red-500', className)}
        {...rest}
      />
    </FieldWrapper>
  );
});
TextArea.displayName = 'TextArea';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ label, error, className, id, children, ...rest }, ref) => {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} htmlFor={fieldId}>
      <select
        id={fieldId}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={clsx(fieldBase, error && 'border-red-500', className)}
        {...rest}
      >
        {children}
      </select>
    </FieldWrapper>
  );
});
Select.displayName = 'Select';
