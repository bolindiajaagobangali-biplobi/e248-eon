/**
 * E248 EON — Bol India Gateway + KALI9 API
 * Static map hosting + authenticated identity/device/link registry.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Cache-Control": "no-store",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders,
    },
  });
}

function makeId(prefix) {
  return `${prefix}-${crypto.randomUUID()}`;
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/api/")) {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: corsHeaders,
        });
      }

      // Public health endpoint
      if (
        path === "/api/health" ||
        path === "/api/v1/health" ||
        path === "/api/kali9/health"
      ) {
        return json({
          ok: true,
          service: "E248 EON",
          project: "Bol India",
          intelligence: "KALI9",
          status: "online",
          apiVersion: "v1",
          capabilities: [
            "static-map-hosting",
            "leaflet-bridge",
            "kali9-health",
            "human-identity-registry",
            "hardware-device-registry",
            "eon-link-registry",
          ],
          storage: env.EON_KV ? "connected" : "not-configured",
          snowfox: "integration-pending",
        });
      }

      // Protect all registration endpoints
      const auth = request.headers.get("Authorization");
      if (
        !env.KALI9_API_TOKEN ||
        auth !== `Bearer ${env.KALI9_API_TOKEN}`
      ) {
        return json({
          ok: false,
          error: "Unauthorized",
        }, 401);
      }

      if (!env.EON_KV) {
        return json({
          ok: false,
          error: "EON_KV binding is not configured",
        }, 500);
      }

      const collections = {
        "/api/kali9/identities": {
          prefix: "identity:",
          type: "human",
          idPrefix: "-EON",
        },
        "/api/kali9/devices": {
          prefix: "device:",
          type: "hardware",
          idPrefix: "+EON",
        },
        "/api/kali9/links": {
          prefix: "link:",
          type: "link",
          idPrefix: "LINK",
        },
      };

      const collection = collections[path];

      if (!collection) {
        return json({
          ok: false,
          error: "API route not found",
          path,
        }, 404);
      }

      // Read registered records
      if (request.method === "GET") {
        const result = await env.EON_KV.list({
          prefix: collection.prefix,
        });

        const records = await Promise.all(
          result.keys.map(async (key) => {
            const value = await env.EON_KV.get(key.name);
            return value ? JSON.parse(value) : null;
          })
        );

        return json({
          ok: true,
          type: collection.type,
          records: records.filter(Boolean),
          count: records.filter(Boolean).length,
        });
      }

      if (request.method !== "POST") {
        return json({
          ok: false,
          error: "Method not allowed",
        }, 405);
      }

      const body = await readJson(request);

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({
          ok: false,
          error: "Valid JSON body required",
        }, 400);
      }

      let record;

      // Human identity: -EON
      if (path === "/api/kali9/identities") {
        if (!body.name || typeof body.name !== "string") {
          return json({
            ok: false,
            error: "A human identity name is required",
          }, 400);
        }

        record = {
          id: makeId("-EON"),
          type: "human",
          name: body.name.trim().slice(0, 100),
          status: "registered",
          createdAt: new Date().toISOString(),
        };
      }

      // Hardware identity: +EON
      if (path === "/api/kali9/devices") {
        if (!body.manufacturer || !body.model) {
          return json({
            ok: false,
            error: "Manufacturer and model are required",
          }, 400);
        }

        record = {
          id: makeId("+EON"),
          type: "hardware",
          manufacturer: String(body.manufacturer).slice(0, 100),
          model: String(body.model).slice(0, 100),
          status: "registered",
          createdAt: new Date().toISOString(),
        };
      }

      // EON Link: human-to-device association
      if (path === "/api/kali9/links") {
        if (!body.humanId || !body.deviceId) {
          return json({
            ok: false,
            error: "humanId and deviceId are required",
          }, 400);
        }

        const human = await env.EON_KV.get(
          `identity:${body.humanId}`
        );

        const device = await env.EON_KV.get(
          `device:${body.deviceId}`
        );

        if (!human || !device) {
          return json({
            ok: false,
            error: "Human identity or device not found",
          }, 404);
        }

        record = {
          id: makeId("LINK"),
          type: "eon-link",
          humanId: body.humanId,
          deviceId: body.deviceId,
          status: "pending-verification",
          createdAt: new Date().toISOString(),
        };
      }

      const key = `${collection.prefix}${record.id}`;

      await env.EON_KV.put(
        key,
        JSON.stringify(record)
      );

      return json({
        ok: true,
        message: "Record registered successfully",
        record,
      }, 201);
    }

    // Preserve existing Bol India static map hosting
    return env.ASSETS.fetch(request);
  },
};