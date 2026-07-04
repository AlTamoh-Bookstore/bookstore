import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Input, Select, TextArea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { bookFormSchema } from '@/lib/validationSchemas';
import type { BookFormValues } from '@/lib/validationSchemas';
import { CATEGORIES } from '@/features/books/categoryAccent';
import type { Book } from '@/features/books/types';
import { useCreateHostBookMutation, useUpdateHostBookMutation } from '../hostApi';
import { FileDropzone } from './FileDropzone';

export function BookForm({ initialBook, onSaved }: { initialBook?: Book; onSaved: () => void }) {
  const { showToast } = useToast();
  const [createBook] = useCreateHostBookMutation();
  const [updateBook] = useUpdateHostBookMutation();
  const [cover, setCover] = useState<File | null>(null);
  const [ebook, setEbook] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: yupResolver(bookFormSchema),
    defaultValues: initialBook
      ? {
          title: initialBook.title,
          author: initialBook.author,
          category: initialBook.category as BookFormValues['category'],
          price: initialBook.price,
          stock: initialBook.stock,
          description: initialBook.description,
        }
      : { category: 'روايات', description: '' },
  });

  async function onSubmit(values: BookFormValues) {
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('author', values.author);
    formData.append('category', values.category);
    formData.append('price', String(values.price));
    formData.append('stock', String(values.stock));
    formData.append('description', values.description ?? '');
    if (cover) formData.append('cover', cover);
    if (ebook) formData.append('file', ebook);

    setProgress(0);
    try {
      if (initialBook) {
        await updateBook({ id: initialBook.id, formData, onUploadProgress: setProgress }).unwrap();
        showToast('تم حفظ التعديلات');
      } else {
        await createBook({ formData, onUploadProgress: setProgress }).unwrap();
        showToast('تمت إضافة الكتاب بنجاح');
        reset();
        setCover(null);
        setEbook(null);
      }
      onSaved();
    } catch (err) {
      showToast((err as { message?: string })?.message || 'فشلت العملية');
    } finally {
      setProgress(null);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-160 flex-col gap-4">
      <Input label="عنوان الكتاب" placeholder="عنوان الكتاب" {...register('title')} error={errors.title?.message} />

      <div className="grid grid-cols-2 gap-3.5">
        <Input label="المؤلف" placeholder="اسم المؤلف" {...register('author')} error={errors.author?.message} />
        <Select label="التصنيف" {...register('category')} error={errors.category?.message}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Input label="السعر (₺)" type="number" step="0.01" placeholder="0" {...register('price')} error={errors.price?.message} />
        <Input label="المخزون" type="number" placeholder="0" {...register('stock')} error={errors.stock?.message} />
      </div>

      <TextArea label="وصف الكتاب" rows={3} placeholder="وصف قصير عن الكتاب..." {...register('description')} error={errors.description?.message} />

      <div className="grid grid-cols-2 gap-3.5">
        <FileDropzone
          label="غلاف الكتاب"
          hint="JPG أو PNG أو WEBP"
          accept={{ 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] }}
          file={cover}
          onFileSelected={setCover}
        />
        <FileDropzone
          label="الملف الرقمي (PDF/EPUB)"
          hint="PDF أو EPUB"
          accept={{ 'application/pdf': ['.pdf'], 'application/epub+zip': ['.epub'] }}
          file={ebook}
          onFileSelected={setEbook}
        />
      </div>

      {progress !== null && (
        <div>
          <div className="mb-1 flex justify-between text-xs font-semibold text-[var(--surface-muted)]">
            <span>جاري الرفع...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-border)]">
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <Button type="submit" loading={isSubmitting} fullWidth>
        {initialBook ? 'حفظ التعديلات' : 'إضافة الكتاب'}
      </Button>
    </form>
  );
}
