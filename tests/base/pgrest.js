// Relais minimal entre l'appli (navigateur) et une base Postgres LOCALE (base.sh) : chaque requête passe avec le rôle « authenticated » et l'identité du joueur, comme sur Supabase.
// Rien ne sort de la machine : l'adresse du vrai serveur est interceptée.
const { spawn } = require("child_process");
const q = v => v === null || v === undefined ? "null" : Array.isArray(v) ? "array[" + v.map(q).join(",") + "]::text[]" : typeof v === "object" ? q(JSON.stringify(v)) + "::jsonb" : typeof v === "number" || typeof v === "boolean" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const psql = (db, sql) => new Promise(res => { const p = spawn("psql", ["-d", db, "-qAtX", "-v", "ON_ERROR_STOP=1"]); let o = "", e = ""; p.stdout.on("data", d => o += d); p.stderr.on("data", d => e += d); p.on("close", c => res(c ? { err: e } : { out: o.trim() })); p.stdin.end(sql); });
exports.psql = psql;
const as = (db, uid, sql) => psql(db, `begin; select set_config('request.jwt.claims', '{"sub":"${uid}","role":"authenticated"}', true) \\g /dev/null\nset local role authenticated; ${sql}; commit;`);
exports.route = async (ctx, db, o = {}) => ctx.route(/supabase\.co/, async r => {
  const rq = r.request(), u = new URL(rq.url()), P = u.pathname, uid = (rq.headers().authorization || "").replace("Bearer ", ""), rep = (s, b) => r.fulfill({ status: s, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: b === undefined ? "" : typeof b === "string" ? b : JSON.stringify(b) });
  if (rq.method() === "OPTIONS") return r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
  if (o.coupe && o.coupe(P, rq)) return r.abort();
  const body = rq.postData() ? JSON.parse(rq.postData()) : {};
  if (P.startsWith("/auth/v1/signup")) { const id = require("crypto").randomUUID(); await psql(db, `insert into auth.users(id,aud,role) values ('${id}','authenticated','authenticated')`); return rep(200, { access_token: id, refresh_token: id, expires_in: 36000, user: { id } }); }
  if (P.startsWith("/auth/v1/")) return rep(200, { access_token: uid || body.refresh_token, refresh_token: uid || body.refresh_token, expires_in: 36000, user: { id: uid || body.refresh_token } });
  let x; const rpc = P.match(/rpc\/(\w+)/);
  if (rpc) { const set = /season_overview|my_catchup|my_history|my_groups_overview/.test(rpc[1]), a = Object.entries(body).map(([k, v]) => k + "=>" + (k === "p_rounds" ? q(JSON.stringify(v)) + "::jsonb" : q(v))).join(",");
    x = await as(db, uid, set ? `select coalesce(jsonb_agg(to_jsonb(z)),'[]') from public.${rpc[1]}(${a}) z` : `select coalesce(to_jsonb(z),'null') from public.${rpc[1]}(${a}) z`);
    if (x.err) { if (o.log !== false && !/season_hall|push/.test(P)) console.log("RPC", rpc[1], x.err.slice(0, 200)); return rep(/does not exist/.test(x.err) ? 404 : 400, { code: /does not exist/.test(x.err) ? "PGRST202" : "P0001", message: x.err }); }
    if (o.apres) await o.apres(rpc[1], body); if (o.perd && o.perd(rpc[1])) return r.abort(); return rep(200, x.out || "null"); }
  const t = P.split("/").pop(), W = [], sel = u.searchParams.get("select") || "*";
  for (const [k, v] of u.searchParams) if (!["select", "order", "limit", "offset", "on_conflict"].includes(k)) { const [op, ...z] = v.split("."); W.push(`t.${k} ${op === "eq" ? "=" : op === "gte" ? ">=" : "="} ${q(z.join("."))}`); }
  const w = W.length ? " where " + W.join(" and ") : "";
  if (rq.method() === "GET") {
    const parts = sel.match(/\w+(\([^)]*\))?/g) || [], cols = parts.map(c => { const m = c.match(/^(\w+)\((.*)\)$/); if (!m) return c === "*" ? "" : `'${c}', t.${c}`; const key = m[1] === "profiles" ? "user_id" : "group_id"; return `'${m[1]}', (select jsonb_build_object(${m[2].split(",").map(z => `'${z}', e.${z}`).join(",")}) from public.${m[1]} e where e.id = t.${key})`; }).join(",");
    x = await as(db, uid, `select coalesce(jsonb_agg(jsonb_build_object(${cols})),'[]') from public.${t} t${w}`);
  } else if (rq.method() === "PATCH") { if (o.patch) o.patch(body); x = await as(db, uid, `update public.${t} t set ${Object.entries(body).map(([k, v]) => k + "=" + q(v)).join(",")}${w}`); }
  else if (rq.method() === "POST") { const K = Object.keys(body); x = await as(db, uid, `insert into public.${t}(${K}) values (${K.map(k => q(body[k]))})${t === "profiles" ? " on conflict (id) do update set " + K.filter(k => k !== "id").map(k => k + "=excluded." + k) : ""}`); }
  else x = { out: "[]" };
  if (x.err) { if (o.log !== false) console.log(rq.method(), t, x.err.slice(0, 250)); return rep(400, { message: x.err }); }
  rep(200, x.out || "[]");
});
exports.session = (p, id) => p.addInitScript(id => { if (!localStorage.getItem("meridien.auth")) localStorage.setItem("meridien.auth", JSON.stringify({ access_token: id, refresh_token: id, expires_at: 4e9, user: { id } })); }, id);
