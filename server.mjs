import { validLead } from "./public/validation.js";
import { publish, snapshot } from "./publisher.mjs";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { timingSafeEqual, createHash } from "node:crypto";
const db = new DatabaseSync(process.env.DATABASE || "pitch.db");
db.exec("CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY, data TEXT)");
const save = db.prepare("INSERT OR REPLACE INTO records VALUES(?,?)");
const get = (id) =>
  JSON.parse(
    String(
      db.prepare("SELECT data FROM records WHERE id=?").get(id)?.data || "null",
    ),
  );
const all = () =>
  db
    .prepare("SELECT data FROM records WHERE id != 'store' ORDER BY id")
    .all()
    .map((row) => JSON.parse(String(row.data)));
if (!get("0"))
  for (const item of JSON.parse(
    readFileSync("public/products.json", "utf8").replace(/^\uFEFF/, ""),
  ))
    save.run(String(item.id), JSON.stringify(item));
const hash = (value) => createHash("sha256").update(value).digest();
const store = () =>
  get("store") || JSON.parse(readFileSync("public/store.json", "utf8"));
let hits = 0;
setInterval(() => (hits = 0), 60000).unref();
createServer(async (req, res) => {
  const send = (code, data) => {
    res.writeHead(code, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  try {
    const path = req.url.split("?")[0].slice(1) || "index.html";
    if (!path.startsWith("api/")) {
      const type = {
        html: "text/html",
        js: "text/javascript",
        css: "text/css",
        webp: "image/webp",
        woff2: "font/woff2",
      }[path.split(".").pop()];
      if (!type || !/^[\w.-]+$/.test(path)) return send(404, null);
      const bytes = readFileSync("public/" + path);
      res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
      return res.end(bytes);
    }
    if (++hits > 120) return send(429, null);
    if (path === "api/store" && req.method === "GET") return send(200, store());
    if (path === "api/products")
      return send(
        200,
        all()
          .filter((x) => typeof x.id === "number")
          .map(({ id, name, price, pack, stock, description }) => ({
            id,
            name,
            price,
            pack,
            stock,
            description,
          })),
      );
    if (
      path !== "api/lead" &&
      (!process.env.OWNER_KEY ||
        !timingSafeEqual(
          hash(req.headers.authorization || ""),
          hash("Bearer " + process.env.OWNER_KEY),
        ))
    )
      return send(401, null);
    if (path === "api/admin" && req.method === "GET") return send(200, all());
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json"
    )
      return send(400, null);
    let body = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 10000) return send(413, null);
    }
    const data = JSON.parse(body);
    if (path === "api/publish") {
      if (
        process.env.ALLOW_PREVIEW_PUSH !== "yes" ||
        data.confirm !== "PUBLISH"
      )
        return send(403, null);
      try {
        return send(
          200,
          await publish(
            snapshot(
              store(),
              all().filter((x) => typeof x.id === "number"),
            ),
          ),
        );
      } catch {
        return send(503, null);
      }
    }
    if (path === "api/store") {
      const values = store();
      for (const name of Object.keys(values)) {
        if (
          typeof data[name] !== "string" ||
          !data[name].trim() ||
          data[name].length > 100
        )
          return send(422, null);
        values[name] = data[name].trim();
      }
      if (!/^91[6-9]\d{9}$/.test(values.phone)) return send(422, null);
      save.run("store", JSON.stringify(values));
      return send(200, values);
    }
    const id = String(data.id);
    const old = get(id);
    if (path === "api/lead") {
      if (!/^[a-f0-9-]{36}$/.test(id) || !validLead(data))
        return send(422, null);
      if (!old)
        save.run(
          id,
          JSON.stringify({
            id,
            Name: data.Name.trim(),
            City: data.City.trim(),
            Phone: data.Phone,
            PIN: data.PIN,
            message: data.message,
            items: data.items,
            Business: data.Business || "",
            Date: data.Date || "",
            consent: true,
            status: "New",
            tracking: "",
            notes: "",
            sale: "",
          }),
        );
      return send(200, id);
    }
    if (path !== "api/admin" || !old) return send(404, null);
    const fields =
      typeof old.id === "number"
        ? ["description", "price", "pack", "stock", "batch", "expiry", "notes"]
        : ["status", "tracking", "notes", "sale"];
    if (
      data.status !== undefined &&
      ![
        "New",
        "Quoted",
        "Ordered",
        "Dispatched",
        "Delivered",
        "Follow-up",
      ].includes(data.status)
    )
      return send(422, null);
    if (data.stock && !/^[0-9]{1,9}$/.test(data.stock)) return send(422, null);
    if (
      [data.price, data.sale].some(
        (v) => v && !/^[0-9]{1,9}(?:\.[0-9]{1,2})?$/.test(v),
      )
    )
      return send(422, null);
    if (
      data.expiry &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(data.expiry) ||
        !Number.isFinite(Date.parse(data.expiry)) ||
        new Date(data.expiry).toISOString().slice(0, 10) !== data.expiry)
    )
      return send(422, null);
    if (
      fields.some(
        (k) =>
          data[k] !== undefined &&
          (typeof data[k] !== "string" || data[k].length > 100),
      )
    )
      return send(422, null);
    for (const key of fields)
      if (typeof data[key] === "string") old[key] = data[key];
    if (
      ["price", "stock", "sale"].some(
        (k) =>
          old[k] !== undefined &&
          old[k] !== "" &&
          (!Number.isFinite(Number(old[k])) || Number(old[k]) < 0),
      )
    )
      return send(422, null);
    save.run(id, JSON.stringify(old));
    send(200, true);
  } catch (error) {
    send(error.code === "ENOENT" ? 404 : 400, null);
  }
}).listen(4173, "127.0.0.1");
