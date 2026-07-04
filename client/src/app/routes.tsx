import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { PageSkeleton } from '@/components/ui/Skeletons';

const Home = lazy(() => import('@/features/marketing/pages/Home'));
const Services = lazy(() => import('@/features/marketing/pages/Services'));
const About = lazy(() => import('@/features/marketing/pages/About'));
const Contact = lazy(() => import('@/features/marketing/pages/Contact'));

const Store = lazy(() => import('@/features/books/pages/Store'));
const BookDetail = lazy(() => import('@/features/books/pages/BookDetail'));

const CartPage = lazy(() => import('@/features/cart/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/features/checkout/pages/CheckoutPage'));
const OrderConfirmation = lazy(() => import('@/features/checkout/pages/OrderConfirmation'));

const Login = lazy(() => import('@/features/auth/pages/Login'));
const Signup = lazy(() => import('@/features/auth/pages/Signup'));
const ForgotPassword = lazy(() => import('@/features/auth/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/features/auth/pages/ResetPassword'));
const VerifyEmail = lazy(() => import('@/features/auth/pages/VerifyEmail'));
const Account = lazy(() => import('@/features/auth/pages/Account'));

const HostDashboard = lazy(() => import('@/features/host/pages/HostDashboard'));

const NotFound = lazy(() => import('@/components/layout/NotFound'));

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageSkeleton />}>{node}</Suspense>;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<Home />) },
      { path: 'store', element: withSuspense(<Store />) },
      { path: 'store/:id', element: withSuspense(<BookDetail />) },
      { path: 'services', element: withSuspense(<Services />) },
      { path: 'about', element: withSuspense(<About />) },
      { path: 'contact', element: withSuspense(<Contact />) },
      { path: 'cart', element: withSuspense(<CartPage />) },
      {
        path: 'checkout',
        element: withSuspense(
          <ProtectedRoute allowedRoles={['user']}>
            <CheckoutPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'order-confirmation/:id',
        element: withSuspense(
          <ProtectedRoute allowedRoles={['user']}>
            <OrderConfirmation />
          </ProtectedRoute>,
        ),
      },
      { path: 'login', element: withSuspense(<Login />) },
      { path: 'signup', element: withSuspense(<Signup />) },
      { path: 'forgot-password', element: withSuspense(<ForgotPassword />) },
      { path: 'reset-password/:token', element: withSuspense(<ResetPassword />) },
      { path: 'verify-email/:token', element: withSuspense(<VerifyEmail />) },
      {
        path: 'account',
        element: withSuspense(
          <ProtectedRoute allowedRoles={['user']}>
            <Account />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'host/*',
        element: withSuspense(
          <ProtectedRoute allowedRoles={['host']}>
            <HostDashboard />
          </ProtectedRoute>,
        ),
      },
      { path: '*', element: withSuspense(<NotFound />) },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
