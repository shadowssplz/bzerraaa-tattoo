// Cliente do Supabase (só a chave pública; a segurança fica nas regras RLS do banco)
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://xraqxpfpgkqtduwjkaov.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_mPOF3JPiDPtyV9TCFZELpg_FHJzadIz',
)
