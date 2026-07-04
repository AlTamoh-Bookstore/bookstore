import * as yup from 'yup';

const passwordRules = yup
  .string()
  .required('كلمة المرور مطلوبة')
  .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
  .matches(/[A-Za-z]/, 'يجب أن تحتوي كلمة المرور على حرف واحد على الأقل')
  .matches(/[0-9]/, 'يجب أن تحتوي كلمة المرور على رقم واحد على الأقل');

export const signupSchema = yup.object({
  name: yup.string().trim().min(2, 'الاسم يجب أن يتكون من حرفين على الأقل').required('الاسم مطلوب'),
  email: yup.string().trim().email('البريد الإلكتروني غير صالح').required('البريد الإلكتروني مطلوب'),
  password: passwordRules,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'كلمتا المرور غير متطابقتين')
    .required('يرجى تأكيد كلمة المرور'),
});
export type SignupFormValues = yup.InferType<typeof signupSchema>;

export const loginSchema = yup.object({
  email: yup.string().trim().email('البريد الإلكتروني غير صالح').required('البريد الإلكتروني مطلوب'),
  password: yup.string().required('كلمة المرور مطلوبة'),
});
export type LoginFormValues = yup.InferType<typeof loginSchema>;

export const forgotPasswordSchema = yup.object({
  email: yup.string().trim().email('البريد الإلكتروني غير صالح').required('البريد الإلكتروني مطلوب'),
});
export type ForgotPasswordFormValues = yup.InferType<typeof forgotPasswordSchema>;

export const resetPasswordSchema = yup.object({
  password: passwordRules,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'كلمتا المرور غير متطابقتين')
    .required('يرجى تأكيد كلمة المرور'),
});
export type ResetPasswordFormValues = yup.InferType<typeof resetPasswordSchema>;

export const checkoutSchema = yup.object({
  name: yup.string().trim().required('الاسم الكامل مطلوب'),
  phone: yup
    .string()
    .trim()
    .matches(/^[0-9+\s-]{7,15}$/, 'رقم الهاتف غير صالح')
    .required('رقم الهاتف مطلوب'),
  city: yup.string().trim().required('المدينة مطلوبة'),
  address: yup.string().trim().min(6, 'يرجى إدخال عنوان تفصيلي أوضح').required('العنوان التفصيلي مطلوب'),
});
export type CheckoutFormValues = yup.InferType<typeof checkoutSchema>;

export const contactSchema = yup.object({
  name: yup.string().trim().required('الاسم الكامل مطلوب'),
  email: yup.string().trim().email('البريد الإلكتروني غير صالح').required('البريد الإلكتروني مطلوب'),
  message: yup.string().trim().min(10, 'الرسالة قصيرة جداً').required('الرسالة مطلوبة'),
});
export type ContactFormValues = yup.InferType<typeof contactSchema>;

export const bookFormSchema = yup.object({
  title: yup.string().trim().required('عنوان الكتاب مطلوب'),
  author: yup.string().trim().required('اسم المؤلف مطلوب'),
  category: yup.string().oneOf(['روايات', 'أدب', 'تاريخ']).required(),
  price: yup
    .number()
    .typeError('السعر يجب أن يكون رقماً')
    .positive('السعر يجب أن يكون أكبر من صفر')
    .required('السعر مطلوب'),
  stock: yup
    .number()
    .typeError('المخزون يجب أن يكون رقماً')
    .min(0, 'المخزون لا يمكن أن يكون سالباً')
    .required('المخزون مطلوب'),
  description: yup.string().trim().default(''),
});
export type BookFormValues = yup.InferType<typeof bookFormSchema>;
