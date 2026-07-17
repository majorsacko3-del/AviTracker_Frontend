// Formate un nombre en devise FCFA avec séparateur de milliers
// Ex: formatFCFA(115000) -> "115 000 FCFA"
export function formatFCFA(montant) {
  const nombre = Number(montant) || 0;

  const formatte = nombre.toLocaleString("fr-FR", {
    maximumFractionDigits: 0,
  });

  return `${formatte} FCFA`;
}

// Formate un nombre en version compacte pour les petites cartes
// Ex: formatCompactFCFA(100000) -> "100K", formatCompactFCFA(1500000) -> "1.5M"
export function formatCompactFCFA(montant) {
  const nombre = Number(montant) || 0;
  const abs = Math.abs(nombre);

  if (abs >= 1_000_000) {
    return `${(nombre / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }

  if (abs >= 1_000) {
    return `${(nombre / 1_000).toFixed(0)}K`;
  }

  return `${nombre}`;
}

// Formate une date en "Aujourd'hui" / "Hier" / "Il y a X jours" / date complète au-delà
export function formatDateRelative(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);
  const maintenant = new Date();

  // On compare uniquement les jours calendaires (on ignore les heures)
  const dateJour = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const aujourdHui = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate()
  );

  const diffJours = Math.round((aujourdHui - dateJour) / (1000 * 60 * 60 * 24));

  if (diffJours === 0) return "Aujourd'hui";
  if (diffJours === 1) return "Hier";
  if (diffJours > 1 && diffJours <= 30) return `Il y a ${diffJours} jours`;

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
