import API from "./api";

const toNumber = (value) => Number(value || 0);

export const buildVentePayload = ({ lotId, quantite, prixVenteUnitaire }) => {
  const quantiteVendue = toNumber(quantite);
  const prixUnitaire = toNumber(prixVenteUnitaire);

  return {
    lot_id: String(lotId).trim(),
    quantite_vendue: quantiteVendue,
    prix_vente_unitaire: prixUnitaire,
    prix_unitaire: prixUnitaire,
    montant_total: quantiteVendue * prixUnitaire,
  };
};

const venteService = {
  create: ({ lotId, quantite, prixVenteUnitaire }) =>
    API.post(
      "/ventes",
      buildVentePayload({
        lotId,
        quantite,
        prixVenteUnitaire,
      })
    ),
  update: (id, { lotId, quantite, prixVenteUnitaire }) =>
    API.put(
      `/ventes/${id}`,
      buildVentePayload({
        lotId,
        quantite,
        prixVenteUnitaire,
      })
    ),
};

export default venteService;
