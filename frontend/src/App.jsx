import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import UsersPage from './pages/UsersPage';
import CompaniesPage from './pages/CompaniesPage';
import CompanyFormPage from './pages/CompanyFormPage';
import CompanyDetailsPage from './pages/CompanyDetailsPage';
import { RelationshipList, RelationshipForm, RelationshipDetails } from './pages/RelationshipsPages';
import './styles.css';
export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<AppShell/>}>
      <Route index element={<Navigate to="/profile" replace/>}/>
      <Route path="profile" element={<ProfilePage/>}/>
      <Route path="companies" element={<CompaniesPage/>}/>
      <Route element={<ProtectedRoute roles={['admin','sales_manager','sales_representative']}/> }>
        <Route path="contacts" element={<RelationshipList/>}/>
        <Route path="contacts/new" element={<RelationshipForm/>}/>
        <Route path="contacts/:id" element={<RelationshipDetails/>}/>
        <Route path="contacts/:id/edit" element={<RelationshipForm/>}/>
        <Route path="leads" element={<RelationshipList lead/>}/>
        <Route path="leads/:id" element={<RelationshipDetails lead/>}/>
        <Route path="leads/:id/edit" element={<RelationshipForm lead/>}/>
      </Route>
      <Route element={<ProtectedRoute roles={['admin','sales_manager']}/> }><Route path="leads/new" element={<RelationshipForm lead/>}/></Route>
      <Route path="companies/:id" element={<CompanyDetailsPage/>}/>
      <Route element={<ProtectedRoute roles={['admin']}/> }><Route path="users" element={<UsersPage/>}/></Route>
      <Route element={<ProtectedRoute roles={['admin','sales_manager']}/> }>
        <Route path="companies/new" element={<CompanyFormPage/>}/>
        <Route path="companies/:id/edit" element={<CompanyFormPage/>}/>
      </Route>
    </Route></Route>
    <Route path="*" element={<Navigate to="/profile" replace/>}/>
  </Routes></AuthProvider></BrowserRouter>;
}
