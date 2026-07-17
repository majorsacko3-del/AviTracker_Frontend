export const asArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.lots)) return payload.lots;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

export const sameId = (a, b) =>
  a !== undefined && a !== null && b !== undefined && b !== null && String(a) === String(b);

export const getRecordId = (record) => record?.id ?? record?._id ?? record?.lot_id;

export const getLotLabel = (lot, fallback = "Lot") =>
  lot?.nom_lot || lot?.nom || lot?.code_lot || fallback;

export const getLotInitialQuantity = (lot) =>
  Number(lot?.quantite_initiale ?? lot?.quantite ?? 0);

export const getVenteTotal = (vente) => {
  const unitPrice = Number(vente?.prix_vente_unitaire ?? vente?.prix_unitaire ?? 0);
  const quantity = Number(vente?.quantite_vendue ?? vente?.quantite ?? 0);
  return Number(vente?.montant_total ?? quantity * unitPrice);
};

export const getPerteQuantity = (perte) =>
  Number(perte?.quantite ?? perte?.nombre ?? perte?.quantite_perdue ?? 0);

export const getPerteAmount = (perte) =>
  Number(perte?.montant ?? perte?.montant_total ?? perte?.cout_total ?? 0);

export const getUserLots = (lots, user) =>
  asArray(lots).filter((lot) => !user?.id || sameId(lot.user_id, user.id));

export const getLotIds = (lots) => lots.map(getRecordId).filter((id) => id !== undefined && id !== null);

export const belongsToLots = (record, lotIds) =>
  lotIds.some((lotId) => sameId(record?.lot_id ?? record?.lotId, lotId));

export const buildLotMap = (lots) =>
  lots.reduce((map, lot, index) => {
    const lotId = getRecordId(lot);
    if (lotId !== undefined && lotId !== null) {
      map[String(lotId)] = getLotLabel(lot, `Lot ${index + 1}`);
    }
    return map;
  }, {});

export const getLotMapValue = (map, lotId, fallback = "Lot") =>
  map[String(lotId)] || fallback;
