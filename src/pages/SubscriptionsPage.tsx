import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { ConfirmAction } from '../components/ConfirmAction'
import { ErrorMessage, Loading } from '../components/Status'

const labels = { active: 'Activ', expired: 'Expirat', cancelled: 'Anulat' }

export default function SubscriptionsPage() {
  const { user, token } = useAuth()
  const client = useQueryClient()
  const key = ['memberships', user?.id]
  const plans = useQuery({ queryKey: ['subscriptions'], queryFn: api.subscriptions })
  const memberships = useQuery({ queryKey: key, queryFn: () => api.memberships(token!), enabled: Boolean(token) })

  const change = useMutation({
    mutationFn: ({ id, cancel }: { id: number; cancel?: boolean }) =>
      cancel ? api.unsubscribe(id, token!) : api.subscribe(id, token!),
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: key }),
      client.invalidateQueries({ queryKey: ['notifications', user?.id] }),
    ]),
  })
  const error = plans.error ?? memberships.error ?? change.error

  return <section className="space-y-6">
    <h1 className="text-3xl font-extrabold">Abonamente</h1>
    {(plans.isPending || (token && memberships.isPending)) && <Loading />}
    {error && <ErrorMessage message={error.message} />}
    {!token && <Link to="/login" className="btn-primary">Intră în cont pentru a activa un abonament</Link>}
    {token && <section className="space-y-3">
      <h2 className="text-xl font-bold">Abonamentele mele</h2>
      {memberships.data?.length === 0 && <p>Nu ai abonamente.</p>}
      {memberships.data?.map(member => <article key={member.id} className="card space-y-2 p-5">
        <h3 className="font-bold">{member.name} · {labels[member.status]}</h3>
        <p>{member.conditions}</p>
        <p>Valabil până la {new Date(member.endsAt).toLocaleString('ro-RO')} · Reducere {member.discountPercent}%</p>
        {member.status === 'active' && <ConfirmAction label="Anulează abonamentul" pending={change.isPending}
          onConfirm={() => change.mutate({ id: member.id, cancel: true })} />}
      </article>)}
    </section>}
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Planuri disponibile</h2>
      {plans.data?.length === 0 && <p>Momentan nu sunt publicate abonamente.</p>}
      {plans.data?.map(plan => <article key={plan.id} className="card space-y-2 p-6">
        <h3 className="text-lg font-bold">{plan.name}</h3>
        <p>{plan.conditions}</p>
        <p>{plan.price.toFixed(2)} RON · {plan.durationDays} zile · Reducere {plan.discountPercent}%</p>
        {token && !memberships.data?.some(item => item.planId === plan.id && item.status === 'active') &&
          <ConfirmAction label="Activează abonamentul" pending={change.isPending} onConfirm={() => change.mutate({ id: plan.id })} />}
      </article>)}
    </section>
  </section>
}
