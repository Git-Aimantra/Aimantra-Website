const { eq, sql } = require("drizzle-orm");
const { getDb, schema } = require("../db/client");

const DEFAULT_MAIL = {
  autoReply: {
    enabled: true,
    subject: "Thanks for contacting AiMantra, {{firstName}}",
    heading: "We've received your message",
    body:
      "Hi {{firstName}},\n\nThank you for reaching out to AiMantra. Your enquiry has reached our team and we'll get back to you by email or phone shortly.\n\nFor reference, here is what you sent:\n\n{{message}}\n\nWarm regards,\nTeam AiMantra",
  },
  adminNotify: {
    subject: "New website enquiry from {{name}}",
  },
};

async function getSetting(key, fallback) {
  const db = getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key)).limit(1);
  return row ? row.value : fallback;
}

async function setSetting(key, value) {
  const db = getDb();
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: sql`now()` } });
  return value;
}

async function getMailSettings() {
  const v = await getSetting("mail", null);
  return {
    autoReply: { ...DEFAULT_MAIL.autoReply, ...(v && v.autoReply) },
    adminNotify: { ...DEFAULT_MAIL.adminNotify, ...(v && v.adminNotify) },
  };
}

module.exports = { DEFAULT_MAIL, getSetting, setSetting, getMailSettings };
