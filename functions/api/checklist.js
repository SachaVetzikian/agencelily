// Route /api/checklist sur Cloudflare Pages : réutilise api/checklist.js (voir api/_cloudflare.js)
import handler from "../../api/checklist.js";
import { adapt } from "../../api/_cloudflare.js";

export const onRequest = adapt(handler);
