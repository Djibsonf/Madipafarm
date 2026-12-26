/** Liens WhatsApp classiques (wa.me) : le message est prérempli, l'envoi reste manuel. */

export const normaliserTel = (t) => {
  let d = String(t || '').replace(/\D/g, '')
  if (d.startsWith('00221')) d = d.slice(2)
  if (d.length === 9) d = '221' + d
  return d
}

export const waLien = (telephone, message) => {
  const num = normaliserTel(telephone)
  return num ? `https://wa.me/${num}?text=${encodeURIComponent(message)}` : ''
}

const nomComplet = (o, nom = 'nom', prenom = 'prenom') =>
  [o?.[prenom], o?.[nom]].filter(Boolean).join(' ').trim() || 'Madipafarm'

export const messageCommande = (c) => {
  const produits = (c.lignes || []).map((l) => `${l.quantite} × ${l.nomProduitSnapshot}`).join(', ')
  const etat = c.statut === 'CONFIRMEE' ? 'confirmée'
    : c.statut === 'ANNULEE' ? 'annulée'
      : c.statut === 'LIVREE_RETIREE' ? 'livrée ou retirée' : 'enregistrée'
  return `Bonjour ${nomComplet(c, 'nomClient', 'prenomClient')}, votre commande ${c.reference} chez Madipafarm est ${etat}`
    + (produits ? ` : ${produits}` : '.')
    + (c.localite ? ` Localité : ${c.localite}.` : '')
    + ' Les modalités de paiement vous seront communiquées après confirmation (aucun paiement en ligne).'
}

export const messageInscription = (i) => {
  const formation = i.formation?.titre || 'notre formation'
  const etat = i.statut === 'CONFIRMEE' ? 'confirmée'
    : (i.statut === 'REFUSEE' || i.statut === 'ANNULEE') ? 'non retenue'
      : i.statut === 'TERMINEE' ? 'terminée' : 'enregistrée'
  return `Bonjour ${nomComplet(i)}, votre inscription ${i.reference} à la formation « ${formation} » est ${etat}`
    + (i.localite ? ` (${i.localite})` : '') + '.'
    + ' Madipafarm vous contactera pour les modalités pratiques et de paiement (aucun paiement en ligne).'
}

export const messageClient = (clients) =>
  `Bonjour ${nomComplet(clients)}, nous vous écrivons depuis Madipafarm au sujet de vos commandes et inscriptions.`
