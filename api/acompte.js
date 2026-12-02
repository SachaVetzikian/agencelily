// Paiement de l'acompte d'un devis signé, via Stripe Checkout.
// Variable : STRIPE_SECRET_KEY. Sans elle, renvoie vers le devis, qui affiche le virement.
const { calculer, decoder, expire } = require("./_grille");

module.exports = async function handler(req, res) {
  const { d, s } = req.query;
  const site = process.env.SITE_URL || "https://www.agencelily.fr";
  const retour = `${site}/devis/v/?d=${encodeURIComponent(d || "")}&s=${encodeURIComponent(s || "")}`;
  const devis = decoder(d, s, process.env.DEVIS_SECRET);
  if (!devis || expire(devis)) return res.redirect(303, retour);
  const calc = calculer(devis);
  const cle = process.env.STRIPE_SECRET_KEY;
  if (calc.erreur || !cle) return res.redirect(303, retour);

  const p = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(Math.round(calc.acompte * 100)),
    "line_items[0][price_data][product_data][name]": `Acompte ${Math.round(calc.acompte)} € : livre d'or ${calc.offre}, devis ${devis.n}`,
    customer_email: devis.email,
    client_reference_id: devis.n,
    "metadata[devis]": devis.n,
    "metadata[date_evenement]": devis.date || "",
    success_url: `${retour}&paye=1`,
    cancel_url: retour,
    locale: "fr",
  });
  try {
    const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: p.toString(),
    });
    const session = await r.json();
    if (!r.ok || !session.url) {
      console.error("Stripe", r.status, session);
      return res.redirect(303, retour);
    }
    return res.redirect(303, session.url);
  } catch (e) {
    console.error(e);
    return res.redirect(303, retour);
  }
};
