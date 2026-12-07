import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import RestaurantDashboard from '@/components/dashboard/RestaurantDashboard'
import ProducerDashboard from '@/components/dashboard/ProducerDashboard'
import WholesalerDashboard from '@/components/dashboard/WholesalerDashboard'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (!profile) redirect('/cadastro')
  
  switch (profile.role) {
    case 'restaurant': return <RestaurantDashboard profile={profile} />
    case 'producer': return <ProducerDashboard profile={profile} />
    case 'wholesaler': return <WholesalerDashboard profile={profile} />
    default: redirect('/login')
  }
}
