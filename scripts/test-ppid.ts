/** API contract/authorization regression checks without a live database.
 * Run: npx tsx --test scripts/test-ppid.ts
 */
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createRequire } from "node:module";
import { NextRequest, NextResponse } from "next/server";
import { isSafePpidUrl, validatePpidPage } from "../lib/ppid";
import { validateDocument } from "../lib/document-validation";

const require = createRequire(import.meta.url);
const allowed = new Set<string>();
const checked: string[] = [];
const calls: { operation: string; args: any }[] = [];
let stored: any;
let page: any;
function mockModule(path: string, exports: object) {
  const id = require.resolve(path);
  require.cache[id] = { id, filename: id, loaded: true, exports } as NodeModule;
}
mockModule("../lib/auth-helpers", {
  requirePermission: async (permission: string) => {
    checked.push(permission);
    return allowed.has(permission)
      ? { session: { user: { id: "admin" } } }
      : NextResponse.json({ error: "Forbidden" }, { status: 403 });
  },
});
mockModule("../lib/prisma", {
  prisma: {
    document: {
      findMany: async (args: any) => {
        calls.push({ operation: "list", args });
        return [];
      },
      findUnique: async () => stored,
      create: async (args: any) => {
        calls.push({ operation: "create", args });
        return { id: "new", ...args.data };
      },
      update: async (args: any) => {
        calls.push({ operation: "update", args });
        return { ...stored, ...args.data };
      },
      delete: async (args: any) => {
        calls.push({ operation: "delete", args });
        return stored;
      },
    },
    ppidPage: {
      findFirst: async (args: any) => {
        calls.push({ operation: "publicPage", args });
        return page?.isPublished === args.where.isPublished ? page : null;
      },
      findUnique: async () => page,
      upsert: async (args: any) => {
        calls.push({ operation: "savePage", args });
        return args.update;
      },
    },
  },
});
const documents = require("../app/api/documents/route");
const publicPages = require("../app/api/ppid/[slug]/route");
const adminPages = require("../app/api/admin/ppid/[slug]/route");
function request(method: string, data?: object, query = "") {
  return new NextRequest(`http://localhost/api/documents${query}`, {
    method,
    ...(data
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {}),
  });
}
const context = (slug = "beranda") => ({ params: Promise.resolve({ slug }) });
beforeEach(() => {
  allowed.clear();
  checked.length = 0;
  calls.length = 0;
  stored = {
    id: "old",
    type: "PPID",
    title: "DIP 2026",
    fileUrl: "/documents/dip.pdf",
    fileName: "dip.pdf",
    description: null,
    fileSize: null,
    order: 0,
    isActive: true,
    ppidCategory: null,
    year: null,
  };
  page = {
    slug: "beranda",
    title: "Profil",
    content: "Draft internal",
    links: [],
    isPublished: false,
  };
});

test("public lists always filter active documents; admin listing needs type-specific permission", async () => {
  assert.equal(
    (await documents.GET(request("GET", undefined, "?type=PPID"))).status,
    200,
  );
  assert.equal(calls[0].args.where.isActive, true);
  assert.equal(
    (
      await documents.GET(
        request("GET", undefined, "?type=PPID&includeInactive=true"),
      )
    ).status,
    403,
  );
  assert.equal(calls.length, 1);
  allowed.add("ppid.view");
  assert.equal(
    (
      await documents.GET(
        request("GET", undefined, "?type=PPID&includeInactive=true"),
      )
    ).status,
    200,
  );
  assert.equal(calls[1].args.where.isActive, undefined);
  assert.equal(
    (await documents.GET(request("GET", undefined, "?includeInactive=true")))
      .status,
    400,
  );
});
test("category/year filters preserve array response and reject malformed filters", async () => {
  const response = await documents.GET(
    request("GET", undefined, "?type=PPID&ppidCategory=SETIAP_SAAT&year=2026"),
  );
  assert.deepEqual(await response.json(), []);
  assert.deepEqual(calls[0].args.where, {
    type: "PPID",
    isActive: true,
    ppidCategory: "SETIAP_SAAT",
    year: 2026,
  });
  for (const query of [
    "?type=WRONG",
    "?type=PPID&ppidCategory=constructor",
    "?type=SPMI&ppidCategory=BERKALA",
    "?year=abcd",
    "?year=2026.5",
    "?includeInactive=1",
  ]) {
    assert.equal(
      (await documents.GET(request("GET", undefined, query))).status,
      400,
      query,
    );
  }
  await documents.GET(
    request("GET", undefined, "?type=PPID&ppidCategory=uncategorized"),
  );
  assert.equal(calls[1].args.where.ppidCategory, null);
});
test("legacy documents remain accessible without assigning a category or changing their URLs", async () => {
  allowed.add("ppid.update");
  const response = await documents.PUT(
    request("PUT", { id: "old", title: "DIP lama" }),
  );
  const result = await response.json();
  assert.equal(result.ppidCategory, null);
  assert.equal(result.fileUrl, stored.fileUrl);
  assert.equal(result.id, "old");
});
test("SPMI permission alone cannot mutate PPID; forged request type cannot bypass the source permission", async () => {
  allowed.add("spmi-documents.update");
  allowed.add("spmi-documents.delete");
  allowed.add("spmi-documents.create");
  assert.equal((await documents.POST(request("POST", stored))).status, 403);
  assert.equal(
    (await documents.PUT(request("PUT", { id: "old", type: "SPMI" }))).status,
    403,
  );
  assert.equal(
    (await documents.DELETE(request("DELETE", undefined, "?id=old&type=SPMI")))
      .status,
    403,
  );
  assert.equal(calls.length, 0);
});
test("type changes require both source and target permissions and clear PPID category", async () => {
  stored.ppidCategory = "BERKALA";
  allowed.add("ppid.update");
  assert.equal(
    (await documents.PUT(request("PUT", { id: "old", type: "SPMI" }))).status,
    403,
  );
  allowed.add("spmi-documents.update");
  const response = await documents.PUT(
    request("PUT", { id: "old", type: "SPMI" }),
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ppidCategory, null);
  assert.deepEqual(calls[0].args.where, { id: "old", type: "PPID" });
});
test("PPID mutations preserve publication and metadata; incoming IDs/timestamps cannot overwrite stored fields", async () => {
  allowed.add("ppid.update");
  allowed.add("ppid.create");
  allowed.add("ppid.delete");
  const response = await documents.PUT(
    request("PUT", {
      id: "old",
      ppidCategory: "SETIAP_SAAT",
      year: 2026,
      isActive: false,
      createdAt: "forged",
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(calls[0].args.data.isActive, false);
  assert.equal(calls[0].args.data.year, 2026);
  assert.equal(calls[0].args.data.createdAt, undefined);
  assert.equal(
    (
      await documents.POST(
        request("POST", {
          type: "PPID",
          title: "Baru",
          fileName: "dip.pdf",
          fileUrl: "/documents/dip.pdf",
        }),
      )
    ).status,
    200,
  );
  assert.equal(calls[1].args.data.isActive, true);
  assert.equal(
    (await documents.DELETE(request("DELETE", undefined, "?id=old"))).status,
    200,
  );
  assert.deepEqual(calls[2].args.where, { id: "old", type: "PPID" });
});
test("SPMI, Audit and Regulation retain existing mutation permission and response shape", async () => {
  for (const type of ["SPMI", "AUDIT", "REGULATION"]) {
    stored.type = type;
    allowed.add("spmi-documents.create");
    allowed.add("spmi-documents.update");
    allowed.add("spmi-documents.delete");
    assert.equal((await documents.POST(request("POST", stored))).status, 200);
    assert.equal(
      (await documents.PUT(request("PUT", { id: "old", title: "Updated" })))
        .status,
      200,
    );
    assert.equal(
      (await documents.DELETE(request("DELETE", undefined, "?id=old"))).status,
      200,
    );
  }
  assert.ok(
    checked.every((permission) => permission.startsWith("spmi-documents.")),
  );
});
test("invalid metadata and unsafe file links return 400 before a write", async () => {
  allowed.add("ppid.update");
  for (const data of [
    { year: "2026" },
    { year: 2026.1 },
    { ppidCategory: "INVALID" },
    { fileUrl: "javascript:alert(1)" },
    { isActive: "false" },
    { order: -1 },
  ]) {
    assert.equal(
      (await documents.PUT(request("PUT", { id: "old", ...data }))).status,
      400,
    );
  }
  assert.equal(calls.length, 0);
  stored = null;
  assert.equal(
    (await documents.PUT(request("PUT", { id: "missing" }))).status,
    404,
  );
});
test("public page API never returns drafts; unknown slugs are 404", async () => {
  assert.equal(
    await (await publicPages.GET(request("GET"), context())).json(),
    null,
  );
  page.isPublished = true;
  assert.equal(
    (await (await publicPages.GET(request("GET"), context())).json()).content,
    "Draft internal",
  );
  assert.equal(
    (await publicPages.GET(request("GET"), context("arbitrary"))).status,
    404,
  );
});
test("admin page read and update permissions are enforced independently", async () => {
  assert.equal((await adminPages.GET(request("GET"), context())).status, 403);
  allowed.add("ppid.view");
  assert.equal(
    (await (await adminPages.GET(request("GET"), context())).json())
      .isPublished,
    false,
  );
  assert.equal(
    (await adminPages.PUT(request("PUT", page), context())).status,
    403,
  );
  allowed.add("ppid.update");
  assert.equal(
    (await adminPages.PUT(request("PUT", page), context())).status,
    200,
  );
  assert.equal(
    (await adminPages.PUT(request("PUT", page), context("invalid"))).status,
    404,
  );
  assert.equal(
    (
      await adminPages.PUT(
        request("PUT", {
          ...page,
          links: [{ label: "Bad", url: "javascript:alert(1)" }],
        }),
        context(),
      )
    ).status,
    400,
  );
});
test("link and page validation reject script/protocol-relative/control URLs", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,test",
    "//evil.example",
    "/\\evil",
    "https://user:pass@example.org",
    " https://example.org",
    "/\n/evil",
  ])
    assert.equal(isSafePpidUrl(url), false, url);
  for (const url of [
    "/tentang-kami",
    "https://ppid.unsoed.ac.id/",
    "http://localhost/test",
  ])
    assert.equal(isSafePpidUrl(url), true);
  assert.equal(validatePpidPage({ ...page, title: " " }), false);
  assert.equal(validatePpidPage({ ...page, isPublished: "false" }), false);
  assert.equal(validatePpidPage(page), true);
  assert.equal(
    validateDocument({ ...stored, ppidCategory: "BERKALA" }, "SPMI"),
    "Kategori PPID tidak valid untuk tipe dokumen ini",
  );
});

test("rendered PPID content sanitizes HTML and excludes unsafe preview links", () => {
  const React = require("react");
  // tsx uses the classic JSX runtime for this repo; Next supplies React automatically.
  Object.assign(globalThis, { React });
  const { renderToStaticMarkup } = require("react-dom/server");
  const { PpidContent } = require("../components/ppid/page-content");
  const html = renderToStaticMarkup(
    React.createElement(PpidContent, {
      page: {
        ...page,
        content:
          '<p>Informasi resmi</p><script>alert(1)</script><img src="/test.png" onerror="alert(2)">',
        links: [
          { label: "Unsafe", url: "javascript:alert(3)" },
          { label: "Official", url: "https://ppid.unsoed.ac.id/" },
        ],
      },
    }),
  );
  assert.ok(html.includes("Informasi resmi"));
  assert.ok(html.includes('href="https://ppid.unsoed.ac.id/"'));
  assert.ok(!html.includes("<script"));
  assert.ok(!html.includes("onerror"));
  assert.ok(!html.includes("javascript:"));
});
