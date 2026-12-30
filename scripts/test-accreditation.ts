/** Accreditation status classification checks without a live database.
 * Run: npx tsx --test scripts/test-accreditation.ts
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { AccreditationRank } from "@prisma/client";
import {
  ACCREDITATION_RANKS,
  countRanks,
  getRankChipColor,
  getRankFullLabel,
  getRankLabel,
  getRankOptions,
  matchesRankSearch,
} from "../lib/accreditation-ranks";

const require = createRequire(import.meta.url);
const CURRENT = ["UNGGUL", "TERAKREDITASI_PERTAMA", "TERAKREDITASI_SEMENTARA", "PROGRAM_STUDI_BARU"];

test("offers exactly the four current statuses, in order, for new data", () => {
  assert.deepEqual(getRankOptions().map(({ key }) => key), CURRENT);
  assert.deepEqual(getRankOptions().map(({ fullLabel }) => fullLabel), [
    "Terakreditasi Unggul",
    "Terakreditasi Pertama",
    "Terakreditasi Sementara",
    "Program Studi Baru (Memenuhi Persyaratan Minimum Akreditasi)",
  ]);
});

test("keeps a program's legacy rank selectable while editing it", () => {
  assert.deepEqual(getRankOptions("BAIK_SEKALI").map(({ key }) => key), [...CURRENT, "BAIK_SEKALI"]);
  assert.deepEqual(getRankOptions("UNGGUL").map(({ key }) => key), CURRENT);
});

test("lists the same ranks as the Prisma enum", () => {
  assert.deepEqual(
    ACCREDITATION_RANKS.map(({ key }) => key as string).sort(),
    Object.values(AccreditationRank).sort(),
  );
});

test("migration keeps every enum value in schema order", () => {
  const sql = readFileSync(
    new URL("../prisma/migrations/20261230000000_add_accreditation_statuses/migration.sql", import.meta.url),
    "utf8",
  );
  const values = (sql.match(/ENUM\(([^)]*)\)/)?.[1] ?? "").split(",").map((value) => value.trim().replace(/'/g, ""));
  assert.deepEqual(values, Object.values(AccreditationRank));
});

test("counts current statuses even at zero but hides unused legacy ranks", () => {
  const counts = countRanks([{ rank: "UNGGUL" }, { rank: "UNGGUL" }, { rank: "B" }, { rank: null }]);
  assert.deepEqual(counts.map(({ rank, value }) => [rank, value]), [
    ["UNGGUL", 2],
    ["TERAKREDITASI_PERTAMA", 0],
    ["TERAKREDITASI_SEMENTARA", 0],
    ["PROGRAM_STUDI_BARU", 0],
    ["B", 1],
  ]);
});

test("falls back safely for missing and unknown ranks", () => {
  assert.equal(getRankLabel(null), "-");
  assert.equal(getRankLabel("LAINNYA"), "LAINNYA");
  assert.equal(getRankFullLabel(null), "-");
  assert.equal(getRankChipColor(null), "default");
});

test("search finds a status by its displayed name", () => {
  assert.equal(matchesRankSearch("PROGRAM_STUDI_BARU", "persyaratan minimum"), true);
  assert.equal(matchesRankSearch("BAIK_SEKALI", "baik sekali"), true);
  assert.equal(matchesRankSearch("UNGGUL", "sementara"), false);
  assert.equal(matchesRankSearch(null, "unggul"), false);
});

test("stats API counts active programs by status", async () => {
  const id = require.resolve("../lib/prisma");
  let where: unknown;
  const prisma = {
    studyProgramAccreditation: {
      findMany: async (args: { where: unknown }) => {
        where = args.where;
        return [{ rank: "TERAKREDITASI_PERTAMA" }, { rank: "TERAKREDITASI" }];
      },
    },
  };
  require.cache[id] = { id, filename: id, loaded: true, exports: { prisma } } as NodeModule;
  const { GET } = require("../app/api/accreditation-stats/route");

  const body = await (await GET()).json();

  assert.deepEqual(where, { isActive: true });
  assert.deepEqual(body.map(({ name, value }: { name: string; value: number }) => [name, value]), [
    ["TERAKREDITASI UNGGUL", 0],
    ["TERAKREDITASI PERTAMA", 1],
    ["TERAKREDITASI SEMENTARA", 0],
    ["PROGRAM STUDI BARU", 0],
    ["TERAKREDITASI", 1],
  ]);
});
