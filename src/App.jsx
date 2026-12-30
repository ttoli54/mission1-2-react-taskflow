import { Route, Routes, useLocation } from 'react-router-dom';
import { NoticeProvider } from './components/NoticeProvider.jsx';
import Layout from './components/Layout.jsx';
import { AuthProvider } from './components/AuthProvider.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import Home from './pages/Home.jsx';
import TaskListPage from './pages/TaskListPage.jsx';
import TaskDetailPage from './pages/TaskDetailPage.jsx';
import NewTaskPage from './pages/NewTaskPage.jsx';
import EditTaskPage from './pages/EditTaskPage.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const location = useLocation();
  return (
    <AuthProvider>
    <NoticeProvider>
      <Layout>
        <div className="page-transition" key={location.pathname}>
          <Routes location={location}>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Home />} />
            <Route path="/tasks" element={<TaskListPage />} />
            <Route path="/tasks/new" element={<NewTaskPage />} />
            <Route path="/tasks/:id" element={<TaskDetailPage />} />
            <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
            </Route>
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Layout>
    </NoticeProvider>
    </AuthProvider>
  );
}
