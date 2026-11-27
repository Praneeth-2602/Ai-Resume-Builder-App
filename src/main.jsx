import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import SignInPage from './auth/sign-in/index.jsx';
import SignUpPage from './auth/sign-up/index.jsx';
import { AuthProvider } from './auth/authContext';
import { Toaster } from './components/ui/sonner';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import ViewResume from './my-resume/[resumeId]/view/index.jsx';
import RequireAuth from '@/auth/RequireAuth';

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/auth/sign-in', element: <SignInPage /> },
  { path: '/auth/sign-up', element: <SignUpPage /> },
  {
    element: <App />,
    children: [
      { path: '/dashboard', element: <RequireAuth><Dashboard /></RequireAuth> },
      { path: '/dashboard/resume/:resumeId/edit', element: <RequireAuth><Editor /></RequireAuth> },
    ],
  },
  { path: '/my-resume/:resumeId/view', element: <RequireAuth><ViewResume /></RequireAuth> },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster />
    </AuthProvider>
  </React.StrictMode>,
);
