import { useMeQuery } from '@/features/auth/authApi';
import { AppRouter } from '@/app/routes';

function AuthBootstrap() {
  // Attempts a silent session restore on load: the request goes out without
  // an access token, the axios interceptor's 401 handler exchanges the
  // httpOnly refresh cookie for a fresh access token, and this query then
  // resolves with the current user (see axiosClient.ts + authSlice.ts).
  useMeQuery();
  return null;
}

export default function App() {
  return (
    <>
      <AuthBootstrap />
      <AppRouter />
    </>
  );
}
