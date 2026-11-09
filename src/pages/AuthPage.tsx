import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LogIn, ShieldCheck } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage } from '../components/Status'

const schema = z.object({ name: z.string(), email: z.email('Email invalid'), password: z.string().min(1,'Parolă obligatorie') })
type Credentials = z.infer<typeof schema>
export default function AuthPage({ registerMode = false }: { registerMode?: boolean }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const form = useForm<Credentials>({ resolver:zodResolver(schema), defaultValues:{name:'',email:'',password:''} })
  const mutation = useMutation({mutationFn:async (values:Credentials)=>{
    if(registerMode) {
      if(values.name.trim().length<2 || values.password.length<12) throw new Error('Numele trebuie să aibă 2 caractere, iar parola minimum 12.')
      await api.register(values.name.trim(),values.email,values.password)
    }
    await login(values.email,values.password)
  },onSuccess:()=>navigate('/cont'),onError:(e)=>setError(e.message)})
  return <div className="mx-auto max-w-md"><section className="card p-7 sm:p-9"><div className="mb-5 grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><LogIn size={24}/></div><p className="eyebrow"><ShieldCheck size={15}/> Cont Campus Sports</p><h1 className="mt-2 text-3xl font-extrabold">{registerMode?'Creează cont':'Bine ai revenit'}</h1><p className="mb-7 mt-2 text-sm text-slate-500">{registerMode?'Completează datele pentru a crea un cont.':'Autentifică-te pentru a accesa contul tău.'}</p>
    <form onSubmit={form.handleSubmit(data=>mutation.mutate(data))} className="space-y-4">{registerMode&&<div><label className="label" htmlFor="name">Nume complet</label><input id="name" autoComplete="name" className="input" {...form.register('name')}/></div>}<div><label htmlFor="email" className="label">Email</label><input id="email" type="email" autoComplete="email" className="input" {...form.register('email')}/>{form.formState.errors.email && <p className="field-error">{form.formState.errors.email.message}</p>}</div><div><label htmlFor="password" className="label">Parolă</label><input id="password" type="password" autoComplete={registerMode?'new-password':'current-password'} className="input" {...form.register('password')}/></div>{error&&<ErrorMessage message={error}/>}<button type="submit" disabled={mutation.isPending} className="btn-primary w-full justify-center">{mutation.isPending?'Se procesează...':registerMode?'Creează cont':'Autentificare'}</button></form><p className="mt-6 text-center text-sm text-slate-500">{registerMode?'Ai deja un cont?':'Nu ai cont?'} <Link className="font-bold text-blue-600" to={registerMode?'/login':'/register'}>{registerMode?'Intră în cont':'Înregistrează-te'}</Link></p>
  </section></div>
}
