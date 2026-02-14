import { createBrowserRouter } from 'react-router';
import Home from './pages/Home';
import SelectProfile from './pages/SelectProfile';
import Dashboard from './pages/Dashboard';
import AICoach from './pages/AICoach';
import CryptoModule from './pages/CryptoModule';
import ProgressPage from './pages/ProgressPage';
import Tools from './pages/Tools';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Home,
  },
  {
    path: '/select-profile',
    Component: SelectProfile,
  },
  {
    path: '/dashboard',
    Component: Dashboard,
  },
  {
    path: '/ai-coach',
    Component: AICoach,
  },
  {
    path: '/crypto',
    Component: CryptoModule,
  },
  {
    path: '/progress',
    Component: ProgressPage,
  },
  {
    path: '/tools',
    Component: Tools,
  },
  {
    path: '/tools/:toolType',
    Component: Tools,
  },
  {
    path: '*',
    Component: NotFound,
  },
]);
