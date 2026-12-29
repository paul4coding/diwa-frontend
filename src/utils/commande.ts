import axiosInstance from './axiosInstance';

/** Envoie le panier local au backend et le valide en commande. Lève une erreur si une étape échoue. */
export async function passerCommande(items: { id: number; quantity: number }[]) {
  // Vide d'abord les lignes laissées par un essai interrompu, pour ne pas commander en double
  const { data: panier } = await axiosInstance.get('/api/v1/commande/cart');
  for (const ligne of panier.data?.lignes ?? []) {
    await axiosInstance.delete(`/api/v1/commande/cart/remove/${ligne.id}`);
  }
  for (const item of items) {
    await axiosInstance.post('/api/v1/commande/cart/add', {
      type: 'PIECE',
      referenceId: item.id,
      quantite: item.quantity,
    });
  }
  await axiosInstance.post('/api/v1/commande/checkout');
}
