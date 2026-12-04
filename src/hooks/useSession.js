import { useEffect, useState } from 'react'
import { getMyRole, onAuthChange } from '../lib/api'

/** Papel de quem está logado: undefined (carregando), null (ninguém), 'cliente' ou 'admin' */
export function useSession() {
  const [role, setRole] = useState(undefined)
  useEffect(() => {
    const load = () => getMyRole().then(setRole).catch(() => setRole(null))
    load()
    return onAuthChange(load)
  }, [])
  return role
}
