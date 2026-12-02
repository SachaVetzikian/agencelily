// Calcul et signature des devis. Fichier préfixé par « _ » : Vercel n'en fait pas une route.
// Le prix est toujours recalculé ici à partir de src/_data/grille.json : le client ne peut pas le modifier.
const crypto = require("crypto");
const grille = require("../src/_data/grille.json");

const arrondi = (n) => Math.round(n * 100) / 100;

// d = { offre, options: [ids], heures, zone } → lignes, total, acompte, ou { erreur }
function calculer(d) {
  const offre = grille.offres.find((o) => o.id === d.offre);
  if (!offre) return { erreur: "offre" };
  const lignes = [{ libelle: "Formule " + offre.nom, detail: offre.inclus, prix: offre.prix }];

  for (const id of d.options || []) {
    const o = grille.options.find((x) => x.id === id && x.offres.includes(offre.id));
    if (!o) continue;
    if (o.parHeure) {
      const h = Math.max(o.minHeures || 1, Math.min(12, parseInt(d.heures, 10) || 0));
      lignes.push({ libelle: `${o.nom} (${h} h)`, prix: o.prix * h });
    } else lignes.push({ libelle: o.nom, prix: o.prix });
  }

  if (offre.livree) {
    const z = grille.zones.find((x) => x.id === d.zone) || grille.zones[0];
    if (z.prix === null) return { erreur: "zone" };
    if (z.prix > 0) lignes.push({ libelle: "Déplacement : " + z.nom, prix: z.prix });
  }

  const total = lignes.reduce((s, l) => s + l.prix, 0);
  const ht = arrondi(total / (1 + grille.tauxTva));
  return {
    offre: offre.nom,
    lignes,
    total,
    ht,
    tva: arrondi(total - ht),
    acompte: arrondi(total * grille.acompte),
    caution: offre.livree ? 0 : grille.cautionClickCollect,
  };
}

const b64 = (s) => Buffer.from(s).toString("base64url");
const signer = (data, secret) => crypto.createHmac("sha256", secret).update(data).digest("base64url").slice(0, 32);

function encoder(devis, secret) {
  const d = b64(JSON.stringify(devis));
  return { d, s: signer(d, secret) };
}

function decoder(d, s, secret) {
  if (!d || !s || !secret) return null;
  const attendu = signer(d, secret);
  if (attendu.length !== s.length || !crypto.timingSafeEqual(Buffer.from(attendu), Buffer.from(s))) return null;
  try { return JSON.parse(Buffer.from(d, "base64url").toString()); } catch (e) { return null; }
}

// Un devis est valable grille.validiteJours jours après sa création
const expire = (devis) => Date.now() > devis.cree + grille.validiteJours * 864e5;

module.exports = { grille, calculer, encoder, decoder, expire };
