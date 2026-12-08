import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import UsersPage from './pages/UsersPage';
import './styles.css';
export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<AppShell/>}><Route index element={<Navigate to="/profile" replace/>}/><Route path="profile" element={<ProfilePage/>}/>
      <Route element={<ProtectedRoute roles={['admin']}/> }><Route path="users" element={<UsersPage/>}/></Route>
    </Route></Route><Route path="*" element={<Navigate to="/profile" replace/>}/>
  </Routes></AuthProvider></BrowserRouter>;
}
