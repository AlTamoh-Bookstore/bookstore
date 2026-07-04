import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';

export function Layout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--surface-bg)] text-[var(--surface-text)]">
      <a href="#main-content" className="skip-link">
        الانتقال إلى المحتوى الرئيسي
      </a>
      <Header />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
