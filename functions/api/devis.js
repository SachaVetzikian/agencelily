// Route /api/devis sur Cloudflare Pages : réutilise api/devis.js (voir api/_cloudflare.js)
import handler from "../../api/devis.js";
import { adapt } from "../../api/_cloudflare.js";

export const onRequest = adapt(handler);
