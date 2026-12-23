import { useCallback, useState } from 'react'
import { normaliser } from '../../utils/input'

/** État de formulaire avec normalisation par champ. */
export function useFormulaire(initial) {
  const [form, setForm] = useState(initial)

  const set = (champ, type = 'texte') => (e) => {
    const brut = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    const valeur = typeof brut === 'string' ? normaliser(brut, type) : brut
    setForm((courant) => ({ ...courant, [champ]: valeur }))
  }

  const remplir = useCallback((valeurs) => setForm({ ...initial, ...valeurs }), [initial])
  const vider = useCallback(() => setForm(initial), [initial])

  return { form, setForm, set, remplir, vider }
}

export default useFormulaire
