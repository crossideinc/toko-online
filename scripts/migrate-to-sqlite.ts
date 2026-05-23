#!/usr/bin/env bun
/**
 * Script untuk kembali ke SQLite dari Supabase PostgreSQL
 * 
 * Usage:
 *   bun scripts/migrate-to-sqlite.ts
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { execSync } from "child_process";

const SCHEMA_PATH = "./prisma/schema.prisma";
const SQLITE_SCHEMA_PATH = "./prisma/schema.sqlite.prisma";

console.log("🔄 Toko Online - Kembali ke SQLite");
console.log("===================================\n");

if (!existsSync(SQLITE_SCHEMA_PATH)) {
  console.error("❌ File prisma/schema.sqlite.prisma tidak ditemukan!");
  console.log("Tidak bisa kembali ke SQLite tanpa backup schema.");
  process.exit(1);
}

// Restore SQLite schema
console.log("📦 Restoring SQLite schema...");
const sqliteSchema = readFileSync(SQLITE_SCHEMA_PATH, "utf-8");
writeFileSync(SCHEMA_PATH, sqliteSchema);
console.log("✅ Schema restored to SQLite");

// Update .env to use SQLite
console.log("\n📝 Updating .env...");
const envPath = "./.env";
let envContent = readFileSync(envPath, "utf-8");

// Comment out Supabase lines and uncomment SQLite
envContent = envContent.replace(
  /^DATABASE_URL="postgresql:.*$/m,
  '# DATABASE_URL="postgresql://..."  # Supabase (commented)'
);
envContent = envContent.replace(
  /^DIRECT_URL=.*$/m,
  'DIRECT_URL=""'
);

// Add SQLite URL if not present
if (!envContent.includes('file:/home/z/my-project/db/custom.db')) {
  envContent = `DATABASE_URL="file:/home/z/my-project/db/custom.db"\n` + envContent;
} else {
  envContent = envContent.replace(
    /^#?\s*DATABASE_URL="file:.*$/m,
    'DATABASE_URL="file:/home/z/my-project/db/custom.db"'
  );
}

writeFileSync(envPath, envContent);
console.log("✅ .env updated for SQLite");

// Generate Prisma client
console.log("\n🔧 Generating Prisma client...");
try {
  execSync("bun run db:generate", { stdio: "inherit" });
  console.log("✅ Prisma client generated");
} catch {
  console.error("❌ Failed to generate Prisma client");
  process.exit(1);
}

// Push schema
console.log("\n📤 Pushing schema to SQLite...");
try {
  execSync("bun run db:push", { stdio: "inherit" });
  console.log("✅ Schema pushed to SQLite");
} catch {
  console.error("⚠️  Push failed, trying to seed anyway...");
}

// Seed
console.log("\n🌱 Seeding database...");
try {
  execSync("bun prisma/seed.ts", { stdio: "inherit" });
  console.log("✅ Database seeded");
} catch {
  console.error("⚠️  Seeding failed (you can run manually: bun prisma/seed.ts)");
}

console.log("\n🎉 Berhasil kembali ke SQLite!");
console.log("   ✅ Schema: SQLite");
console.log("   ✅ Database: Local file");
