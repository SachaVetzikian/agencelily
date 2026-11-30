// Formulaire de devis : reçoit la demande et l'envoie par e-mail via Resend (resend.com).
// Variables d'environnement à définir dans Vercel (Settings > Environment Variables) :
//   RESEND_API_KEY  clé API Resend (obligatoire)
//   DEVIS_TO        adresse qui reçoit les demandes (par défaut contact@agencelily.fr)
//   DEVIS_FROM      expéditeur, par défaut "Agence Lily <onboarding@resend.dev>"
//                   (sans domaine vérifié, Resend n'envoie qu'à l'adresse du compte)
//   DEVIS_SECRET    longue phrase secrète qui signe les liens de devis (obligatoire pour le devis en ligne)
//
// Quand le client a choisi une formule, le prix est recalculé ici (api/_grille.js), un devis signé
// est créé et son lien est renvoyé au navigateur, au client et à Agence Lily.

const crypto = require("crypto");
const { calculer, encoder, grille } = require("./_grille");

const CHAMPS = {
  prenom: "Prénom",
  email: "E-mail",
  telephone: "Téléphone",
  date: "Date de l'événement",
  evenement: "Événement",
  lieu: "Ville ou lieu",
  profil: "Profil (partenaire)",
  volume: "Mariages par an",
  invites: "Nombre d'invités",
  formule: "Formule",
  message: "Message",
  config: "Sélection du simulateur",
  estimation: "Estimation",
  service: "Page d'origine (service)",
  pack: "Pack demandé",
  offre: "Formule choisie",
  options: "Options",
  heures: "Heures d'animateur",
  zone: "Zone",
};

function lireCorps(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return Object.fromEntries(new URLSearchParams(req.body));
  return {};
}

const nettoyer = (v) => String(v == null ? "" : v).trim().slice(0, 2000);
const echapper = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

module.exports = async function handler(req, res) {
  const json = /application\/json/.test(req.headers["accept"] || "") || /application\/json/.test(req.headers["content-type"] || "");
  const repondre = (code, data) => {
    if (json) return res.status(code).json(data);
    // Envoi sans JavaScript : retour à la page merci, ou à la page devis en cas d'erreur
    res.setHeader("Location", code === 200 ? "/merci/" : "/devis/?erreur=1");
    return res.status(303).end();
  };

  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const corps = lireCorps(req);
  // Champ piège invisible : rempli uniquement par les robots
  if (nettoyer(corps.site_web)) return repondre(200, { ok: true });

  const d = {};
  for (const k of Object.keys(CHAMPS)) d[k] = nettoyer(corps[k]);

  // Commande de bon cadeau : la date de l'événement n'est pas encore connue
  const cadeau = d.service === "bon-cadeau";
  // Demande de partenariat (lieu, wedding planner) : pas d'événement précis
  const partenaire = d.service === "partenariat";
  if (!d.prenom || (!d.date && !cadeau && !partenaire) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
    return repondre(400, { ok: false, erreur: "champs" });
  }

  const cle = process.env.RESEND_API_KEY;
  const destinataire = process.env.DEVIS_TO || "contact@agencelily.fr";
  if (!cle) return repondre(500, { ok: false, erreur: "config" });

  // Date au format français (12/06/2027)
  const m = d.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) d.date = `${m[3]}/${m[2]}/${m[1]}`;

  // Devis en ligne : formule choisie, zone connue, secret configuré
  let lien = "", devisInfo = null, horsZone = false;
  const site = process.env.SITE_URL || "https://www.agencelily.fr";
  if (d.offre && !cadeau && !partenaire) {
    const options = d.options ? d.options.split(",").map((x) => x.trim()).filter(Boolean) : [];
    const calc = calculer({ offre: d.offre, options, heures: d.heures, zone: d.zone });
    horsZone = calc.erreur === "zone";
    if (!calc.erreur && process.env.DEVIS_SECRET) {
      const iso = m ? `${m[1]}-${m[2]}-${m[3]}` : "";
      const now = new Date();
      const numero = "LILY-" + now.toISOString().slice(2, 10).replace(/-/g, "") + "-" + crypto.randomBytes(2).toString("hex").toUpperCase();
      const devis = { n: numero, cree: now.getTime(), prenom: d.prenom, email: d.email, telephone: d.telephone, date: iso, evenement: d.evenement, lieu: d.lieu, invites: d.invites, offre: d.offre, options, heures: d.heures, zone: d.zone };
      const { d: data, s: sig } = encoder(devis, process.env.DEVIS_SECRET);
      lien = `${site}/devis/v/?d=${data}&s=${sig}`;
      devisInfo = { numero, total: calc.total, acompte: calc.acompte };
      d.estimation = `${calc.total} € TTC (devis ${numero})`;
    }
  }

  const lignes = Object.entries(CHAMPS).filter(([k]) => d[k]);
  const texte = lignes.map(([k, nom]) => `${nom} : ${d[k]}`).join("\n") + (lien ? `\n\nDevis en ligne : ${lien}` : "") + (horsZone ? "\n\nHors zone : devis manuel à envoyer sous 24 h." : "");
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:15px;border-collapse:collapse">${lignes
    .map(([k, nom]) => `<tr><td style="color:#6f655e;vertical-align:top">${nom}</td><td><strong>${echapper(d[k]).replace(/\n/g, "<br>")}</strong></td></tr>`)
    .join("")}</table>${lien ? `<p style="font-family:Arial,sans-serif"><a href="${lien}">Voir le devis ${devisInfo.numero}</a></p>` : ""}${horsZone ? '<p style="font-family:Arial,sans-serif"><strong>Hors zone : devis manuel à envoyer sous 24 h.</strong></p>' : ""}`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.DEVIS_FROM || "Agence Lily <onboarding@resend.dev>",
        to: destinataire.split(",").map((s) => s.trim()),
        reply_to: d.email,
        subject: cadeau ? `Commande de bon cadeau : ${d.formule || "formule à préciser"} (${d.prenom})` : partenaire ? `Demande de partenariat : ${d.lieu || "lieu à préciser"} (${d.prenom})` : `Demande de devis : ${d.evenement || "événement"} le ${d.date} (${d.prenom})`,
        text: texte,
        html,
      }),
    });
    if (!r.ok) {
      console.error("Resend", r.status, await r.text());
      return repondre(502, { ok: false, erreur: "envoi" });
    }
    // Copie du devis au client (sans domaine vérifié dans Resend, cet envoi échoue sans bloquer la demande)
    if (lien) {
      const corpsClient = `Bonjour ${d.prenom},\n\nVoici votre devis ${devisInfo.numero} : ${lien}\n\nTotal : ${devisInfo.total} € TTC. Un acompte de ${devisInfo.acompte} € bloque votre date. Ce devis est valable ${grille.validiteJours} jours.\n\nÀ très vite,\nSacha, Agence Lily`;
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.DEVIS_FROM || "Agence Lily <onboarding@resend.dev>", to: [d.email], reply_to: destinataire.split(",")[0].trim(), subject: `Votre devis Agence Lily ${devisInfo.numero}`, text: corpsClient }),
      }).catch((e) => console.error("Copie client", e));
    }
    return repondre(200, { ok: true, url: lien || undefined, horsZone: horsZone || undefined });
  } catch (e) {
    console.error(e);
    return repondre(502, { ok: false, erreur: "envoi" });
  }
};
