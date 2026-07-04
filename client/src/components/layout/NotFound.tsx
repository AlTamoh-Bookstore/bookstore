import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <EmptyState
      icon="🔍"
      title="الصفحة غير موجودة"
      description="الرابط الذي حاولت الوصول إليه غير موجود أو تم نقله"
      action={
        <Link to="/">
          <Button>العودة للرئيسية</Button>
        </Link>
      }
    />
  );
}
