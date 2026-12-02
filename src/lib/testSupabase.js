
import { supabase } from './supabaseClient'

export async function testSupabaseConnection() {
  console.log('Testing Supabase connection...')

  const { data, error } = await supabase
    .from('connection_test')
    .select('*')
    .limit(5)

  if (error) {
    console.error('Supabase connection failed:', error.message)
    return
  }

  console.log('Supabase connection successful!')
  console.log('Database response:', data)
}
