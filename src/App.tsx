import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './auth/AuthProvider'
import Layout from './components/Layout'
import CatalogPage from './pages/CatalogPage'
import FacilityDetailsPage from './pages/FacilityDetailsPage'
import AdminFacilitiesPage from './pages/AdminFacilitiesPage'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/ProfilePage'
import BookingsPage from './pages/BookingsPage'
import NotificationsPage from './pages/NotificationsPage'
import AdminServicesPage from './pages/AdminServicesPage'
import SubscriptionsPage from './pages/SubscriptionsPage'

const client = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } } })
export default function App() {
  return <QueryClientProvider client={client}><AuthProvider><BrowserRouter><Routes><Route element={<Layout/>}>
    <Route index element={<CatalogPage/>}/><Route path="/facilitati/:id" element={<FacilityDetailsPage/>}/>
    <Route path="/admin/facilitati" element={<AdminFacilitiesPage/>}/><Route path="/login" element={<AuthPage/>}/>
    <Route path="/register" element={<AuthPage registerMode/>}/><Route path="/cont" element={<ProfilePage/>}/>
    <Route path="/notificari" element={<NotificationsPage/>}/><Route path="/admin/servicii" element={<AdminServicesPage/>}/><Route path="/abonamente" element={<SubscriptionsPage/>}/><Route path="/rezervari" element={<BookingsPage/>}/><Route path="*" element={<div className="card p-8"><h1 className="text-2xl font-bold">Pagina nu există</h1></div>}/>
  </Route></Routes></BrowserRouter></AuthProvider></QueryClientProvider>
}
