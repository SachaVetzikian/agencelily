// Renvoie le contenu d'un devis signé, recalculé depuis la grille, pour la page /devis/v/.
// Variables : DEVIS_SECRET (obligatoire), DEVIS_IBAN et DEVIS_BIC (virement), STRIPE_SECRET_KEY (paiement en ligne).
const { grille, calculer, decoder, expire } = require("./_grille");

module.exports = function handler(req, res) {
  const devis = decoder(req.query.d, req.query.s, process.env.DEVIS_SECRET);
  if (!devis) return res.status(404).json({ ok: false, erreur: "introuvable" });
  const calc = calculer(devis);
  if (calc.erreur) return res.status(400).json({ ok: false, erreur: calc.erreur });
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    ok: true,
    devis: {
      numero: devis.n,
      cree: devis.cree,
      valideJusquau: devis.cree + grille.validiteJours * 864e5,
      expire: expire(devis),
      client: { prenom: devis.prenom, email: devis.email, telephone: devis.telephone },
      evenement: devis.evenement,
      date: devis.date,
      lieu: devis.lieu,
      invites: devis.invites,
      ...calc,
    },
    conditions: { acompte: grille.acompte, soldeAvantJours: grille.soldeAvantJours, validiteJours: grille.validiteJours },
    entreprise: grille.entreprise,
    paiement: {
      enLigne: Boolean(process.env.STRIPE_SECRET_KEY),
      iban: process.env.DEVIS_IBAN || "",
      bic: process.env.DEVIS_BIC || "",
    },
  });
};
