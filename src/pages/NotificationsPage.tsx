import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage, Loading } from '../components/Status'

export default function NotificationsPage() {
  const { user, token } = useAuth()
  const client = useQueryClient()
  const key = ['notifications', user?.id]
  const inbox = useQuery({ queryKey: key, queryFn: () => api.notifications(token!), enabled: Boolean(token), refetchInterval: 30_000 })
  const read = useMutation({
    mutationFn: (id: number) => api.readNotification(id, token!),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  })

  return <section className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-3xl font-extrabold">Notificări</h1>
    {!token && <Link to="/login" className="btn-primary">Intră în cont</Link>}
    {token && inbox.isPending && <Loading />}
    {(inbox.error ?? read.error) && <ErrorMessage message={(inbox.error ?? read.error)!.message} />}
    {token && inbox.data?.length === 0 && <p>Nu ai notificări.</p>}
    {inbox.data?.map(item => <article key={item.id} className="card space-y-2 p-5">
      <p className={item.readAt ? '' : 'font-semibold'}>{item.message}</p>
      <time className="block text-sm text-slate-500" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('ro-RO')}</time>
      <div className="flex flex-wrap items-center gap-2">
        {item.bookingId && <Link to="/rezervari" className="btn-subtle">Vezi rezervările</Link>}
        {!item.readAt && <button className="btn-subtle" disabled={read.isPending} onClick={() => read.mutate(item.id)}>Marchează ca citită</button>}
      </div>
    </article>)}
  </section>
}
