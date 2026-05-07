import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://qvqyzcaiktkiiofxccje.supabase.co"
const supabaseAnonKey = "sb_publishable_Jo-1O5ocgGmhoXymap0oDQ_iH-WA8qH"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
