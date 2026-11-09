import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { ShieldCheck, CircleUserRound } from 'lucide-react'
export default function ProfilePage() {
  const {user,logout}=useAuth()
  if(!user) return <div className="card p-8"><h1 className="text-2xl font-extrabold">Contul meu</h1><p className="my-4 text-slate-500">Autentifică-te pentru a consulta profilul.</p><Link className="btn-primary" to="/login">Intră în cont</Link></div>
  return <div><h1 className="mb-6 text-3xl font-extrabold">Profilul meu</h1><div className="card max-w-2xl p-7"><CircleUserRound size={42} className="mb-4 text-blue-600"/><h2 className="text-xl font-extrabold">{user.name}</h2><p className="mt-1 text-slate-500">{user.email}</p><p className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700"><ShieldCheck size={17}/> {user.role}</p><div className="mt-7 flex gap-3">{user.role==='ADMINISTRATOR'&&<Link className="btn-primary" to="/admin/facilitati">Panou admin</Link>}<button className="btn-subtle" onClick={logout}>Deconectare</button></div></div></div>
}
