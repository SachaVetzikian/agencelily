// Adaptateur Cloudflare Pages : fait tourner les fonctions de /api (format Vercel/Node)
// dans Cloudflare Pages Functions, sans les réécrire.
// Les variables d'environnement (RESEND_API_KEY, DEVIS_TO, DEVIS_FROM, RESEND_AUDIENCE_ID)
// se règlent dans Cloudflare : Workers & Pages > agencelily > Settings > Variables and Secrets.
export function adapt(handler) {
  return async ({ request, env }) => {
    globalThis.process = globalThis.process || {};
    process.env = Object.assign({}, process.env, env);

    const headers = {};
    request.headers.forEach((v, k) => (headers[k] = v));
    const type = headers["content-type"] || "";
    let body = {};
    if (request.method === "POST") {
      try {
        if (type.includes("application/json")) body = await request.json();
        else if (type.includes("form")) body = Object.fromEntries(await request.formData());
        else body = await request.text();
      } catch (e) {
        body = {};
      }
    }
    const req = { method: request.method, headers, body, url: request.url };

    return new Promise((resolve) => {
      let code = 200;
      const h = new Headers();
      const res = {
        status(c) { code = c; return res; },
        setHeader(k, v) { h.set(k, v); return res; },
        json(d) {
          h.set("content-type", "application/json; charset=utf-8");
          resolve(new Response(JSON.stringify(d), { status: code, headers: h }));
          return res;
        },
        send(b) { resolve(new Response(b == null ? null : b, { status: code, headers: h })); return res; },
        end(b) { resolve(new Response(b == null ? null : b, { status: code, headers: h })); return res; },
      };
      Promise.resolve(handler(req, res)).catch((e) => {
        console.error(e);
        resolve(new Response(JSON.stringify({ ok: false }), { status: 500, headers: { "content-type": "application/json" } }));
      });
    });
  };
}
