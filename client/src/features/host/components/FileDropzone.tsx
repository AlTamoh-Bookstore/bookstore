import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import clsx from 'clsx';

export function FileDropzone({
  label,
  accept,
  hint,
  file,
  onFileSelected,
}: {
  label: string;
  accept: Record<string, string[]>;
  hint: string;
  file: File | null;
  onFileSelected: (file: File | null) => void;
}) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) onFileSelected(accepted[0]);
    },
    [onFileSelected],
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1,
    multiple: false,
  });

  return (
    <div>
      <div className="mb-1.5 text-[13px] font-bold text-[var(--surface-text)]">{label}</div>
      <div
        {...getRootProps()}
        className={clsx(
          'cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm transition-colors',
          isDragActive ? 'border-brand-500 bg-brand-500/5' : 'border-[var(--surface-border)] bg-[var(--surface-bg)]',
        )}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="font-semibold text-[var(--surface-text)]">{file.name}</div>
        ) : (
          <>
            <div className="text-[var(--surface-text)]">اسحب الملف هنا أو اضغط للاختيار</div>
            <div className="mt-1 text-xs text-[var(--surface-muted)]">{hint}</div>
          </>
        )}
      </div>
      {fileRejections.length > 0 && (
        <p className="mt-1.5 text-xs font-semibold text-red-600">{fileRejections[0].errors[0]?.message}</p>
      )}
    </div>
  );
}
