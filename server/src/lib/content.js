const { sql } = require("drizzle-orm");
const { getDb, schema } = require("../db/client");
const SEED = require("../../seed/content.json");

/** Every editable section key, in admin display order (from the seed snapshot). */
const SECTION_KEYS = Object.keys(SEED.sections);
const DEFAULTS = SEED.sections;

const kind = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);

/**
 * Keeps the site from breaking on a bad save: wherever the original content has
 * a value, the new value must have the same kind (text, number, list, group).
 * New keys are allowed; list items are checked against the first original item.
 */
function checkShape(ref, value, path = "data", errors = []) {
  if (errors.length > 20) return errors;
  const rk = kind(ref);
  const vk = kind(value);
  if (rk === "null" || ref === undefined) return errors;
  if (rk === "string" && vk === "null") return errors;
  if (rk !== vk) {
    errors.push(path + " should be " + (rk === "array" ? "a list" : rk === "object" ? "a group of fields" : rk === "string" ? "text" : rk));
    return errors;
  }
  if (rk === "array" && ref.length && kind(ref[0]) !== "undefined") {
    // Lists can mix item shapes (e.g. one service lists before/after pairs, another plain lines),
    // so each item is compared with the original item at the same position, or the first one.
    value.forEach((item, i) => checkShape(i < ref.length ? ref[i] : ref[0], item, path + "." + i, errors));
  } else if (rk === "object") {
    for (const k of Object.keys(value)) if (k in ref) checkShape(ref[k], value[k], path + "." + k, errors);
  }
  return errors;
}

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/**
 * Stored section + any top-level fields added to the site since it was saved, so
 * new fields show up in the admin with their original values (the public site
 * does the same merge in client/src/data/content.js).
 */
function withDefaults(key, data) {
  const d = DEFAULTS[key];
  if (!isObj(d)) return data === undefined ? d : data;
  if (!isObj(data)) return d;
  return { ...d, ...data };
}

const REVISIONS_KEPT = 20;

/** Keeps the version being replaced, then trims the history to the newest REVISIONS_KEPT. */
async function saveRevision(key, data, adminId) {
  const db = getDb();
  await db.insert(schema.contentRevisions).values({ key, data, createdBy: adminId || null });
  await db.execute(
    sql`delete from content_revisions where key = ${key} and id not in (select id from content_revisions where key = ${key} order by created_at desc, id desc limit ${REVISIONS_KEPT})`
  );
}

async function readAllSections() {
  const db = getDb();
  const rows = await db.select().from(schema.contentSections);
  const sections = {};
  let updatedAt = null;
  for (const r of rows) {
    sections[r.key] = r.data;
    if (!updatedAt || r.updatedAt > updatedAt) updatedAt = r.updatedAt;
  }
  return { sections, updatedAt, rows };
}

async function writeSection(key, data, adminId) {
  const db = getDb();
  const [row] = await db
    .insert(schema.contentSections)
    .values({ key, data, updatedBy: adminId || null })
    .onConflictDoUpdate({
      target: schema.contentSections.key,
      set: { data, updatedAt: sql`now()`, updatedBy: adminId || null },
    })
    .returning();
  return row;
}

module.exports = { SECTION_KEYS, DEFAULTS, checkShape, withDefaults, saveRevision, readAllSections, writeSection };
