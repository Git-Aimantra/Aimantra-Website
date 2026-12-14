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
    value.forEach((item, i) => checkShape(ref[0], item, path + "." + i, errors));
  } else if (rk === "object") {
    for (const k of Object.keys(value)) if (k in ref) checkShape(ref[k], value[k], path + "." + k, errors);
  }
  return errors;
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

module.exports = { SECTION_KEYS, DEFAULTS, checkShape, readAllSections, writeSection };
