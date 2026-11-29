// Basic Express server exposing one GET endpoint that lists
// the services (apps) in your Render account as JSON.
// Requires Node 18+ (built-in fetch).

const crypto = require("crypto");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const RENDER_API_KEY = process.env.RENDER_API_KEY;
const APP_ACCESS_KEY = process.env.APP_ACCESS_KEY;
const RENDER_API_URL = "https://api.render.com/v1/services";

// Fetch all services, following Render's cursor-based pagination.
async function fetchAllServices() {
  const services = [];
  let cursor = null;

  do {
    const url = new URL(RENDER_API_URL);
    url.searchParams.set("limit", "100");
    if (cursor) url.searchParams.set("cursor", cursor);

    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${RENDER_API_KEY}`,
      },
    });

    if (!res.ok) {
      const body = await res.text();
      const err = new Error(`Render API error ${res.status}: ${body}`);
      err.status = res.status;
      throw err;
    }

    const page = await res.json(); // [{ cursor, service: {...} }, ...]
    for (const item of page) services.push(item.service);

    cursor = page.length === 100 ? page[page.length - 1].cursor : null;
  } while (cursor);

  return services;
}

// Only callers who know APP_ACCESS_KEY may use the API.
// Send it as the "x-api-key" header, or as "?key=..." in the URL.
function requireAccessKey(req, res, next) {
  if (!APP_ACCESS_KEY) {
    return res.status(500).json({ error: "APP_ACCESS_KEY is not set" });
  }
  const given = Buffer.from(String(req.get("x-api-key") ?? req.query.key ?? ""));
  const expected = Buffer.from(APP_ACCESS_KEY);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return res.status(401).json({ error: "Invalid or missing access key" });
  }
  next();
}

app.get("/services", requireAccessKey, async (req, res) => {
  if (!RENDER_API_KEY) {
    return res.status(500).json({ error: "RENDER_API_KEY is not set" });
  }

  try {
    const services = await fetchAllServices();
    res.json({
      count: services.length,
      services: services.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
        suspended: s.suspended,
        url: s.serviceDetails?.url ?? null,
        repo: s.repo ?? null,
        branch: s.branch ?? null,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(err.status === 401 ? 401 : 502).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
