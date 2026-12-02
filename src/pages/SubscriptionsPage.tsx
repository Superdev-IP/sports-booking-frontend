import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { ErrorMessage, Loading } from '../components/Status'

export default function SubscriptionsPage() {
  const plans = useQuery({ queryKey: ['subscriptions'], queryFn: api.subscriptions })

  return <section className="space-y-6">
    <h1 className="text-3xl font-extrabold">Abonamente</h1>
    {plans.isPending && <Loading />}
    {plans.error && <ErrorMessage message={plans.error.message} />}
    {plans.data?.length === 0 && <p>Momentan nu sunt publicate abonamente.</p>}
    {plans.data?.map(plan => <article key={plan.id} className="card space-y-2 p-6">
      <h2 className="text-lg font-bold">{plan.name}</h2>
      <p>{plan.conditions}</p>
      <p className="font-semibold">{plan.price.toFixed(2)} RON</p>
    </article>)}
  </section>
}
