import { Outlet } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import Header from './components/custom/Header';

export default function App() {
  return (
    <>
      <Header />
      <Outlet />
      <Toaster />
    </>
  );
}
