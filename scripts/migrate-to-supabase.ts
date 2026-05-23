#!/usr/bin/env bun
/**
 * Script untuk migrasi dari SQLite ke Supabase PostgreSQL
 * 
 * Usage:
 *   bun scripts/migrate-to-supabase.ts
 * 
 * Prasyarat:
 *   - Sudah punya akun Supabase dan project
 *   - Sudah mengisi .env dengan credentials Supabase
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { execSync } from "child_process";

const SCHEMA_PATH = "./prisma/schema.prisma";
const SUPABASE_SCHEMA_PATH = "./prisma/schema.supabase.prisma";
const ENV_PATH = "./.env";

console.log("🔄 Toko Online - Migrasi ke Supabase");
console.log("====================================\n");

// Step 1: Check if Supabase schema exists
if (!existsSync(SUPABASE_SCHEMA_PATH)) {
  console.error("❌ File prisma/schema.supabase.prisma tidak ditemukan!");
  process.exit(1);
}

// Step 2: Check .env for Supabase credentials
const envContent = readFileSync(ENV_PATH, "utf-8");

const hasSupabaseUrl = envContent.includes("supabase.com") && !envContent.includes("[PROJECT-REF]");
const hasDirectUrl = envContent.includes("DIRECT_URL=") && !envContent.includes('DIRECT_URL=""');

if (!hasSupabaseUrl) {
  console.log("⚠️  Supabase credentials belum dikonfigurasi di .env");
  console.log("\n📋 Langkah yang perlu dilakukan:");
  console.log("1. Buka https://supabase.com dan buat project baru");
  console.log("2. Ke Settings → Database → Connection string");
  console.log("3. Copy TRANSACTION POOLER URL (port 6543) → paste ke DATABASE_URL di .env");
  console.log("4. Copy SESSION POOLER URL (port 5432) → paste ke DIRECT_URL di .env");
  console.log("5. Ke Settings → API → copy URL dan anon key");
  console.log("6. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY");
  console.log("7. Isi SUPABASE_SERVICE_ROLE_KEY");
  console.log("8. Jalankan ulang script ini: bun scripts/migrate-to-supabase.ts");
  console.log("\n💡 Contoh .env:");
  console.log('   DATABASE_URL="postgresql://postgres.abc123:MyP@ssword@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"');
  console.log('   DIRECT_URL="postgresql://postgres.abc123:MyP@ssword@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"');
  process.exit(1);
}

// Step 3: Backup current schema
console.log("📦 Backing up current SQLite schema...");
const currentSchema = readFileSync(SCHEMA_PATH, "utf-8");
writeFileSync("./prisma/schema.sqlite.prisma", currentSchema);
console.log("✅ Saved to prisma/schema.sqlite.prisma");

// Step 4: Replace with Supabase schema
console.log("\n🔄 Switching to PostgreSQL schema...");
const supabaseSchema = readFileSync(SUPABASE_SCHEMA_PATH, "utf-8");
writeFileSync(SCHEMA_PATH, supabaseSchema);
console.log("✅ Schema switched to PostgreSQL");

// Step 5: Generate Prisma client
console.log("\n🔧 Generating Prisma client...");
try {
  execSync("bun run db:generate", { stdio: "inherit" });
  console.log("✅ Prisma client generated");
} catch {
  console.error("❌ Failed to generate Prisma client");
  console.log("Reverting to SQLite schema...");
  writeFileSync(SCHEMA_PATH, currentSchema);
  process.exit(1);
}

// Step 6: Push schema to Supabase
console.log("\n📤 Pushing schema to Supabase...");
try {
  execSync("bun run db:push", { stdio: "inherit" });
  console.log("✅ Schema pushed to Supabase");
} catch {
  console.error("❌ Failed to push schema");
  console.log("Reverting to SQLite schema...");
  writeFileSync(SCHEMA_PATH, currentSchema);
  execSync("bun run db:generate", { stdio: "inherit" });
  process.exit(1);
}

// Step 7: Seed database
console.log("\n🌱 Seeding database...");
try {
  execSync("bun prisma/seed.ts", { stdio: "inherit" });
  console.log("✅ Database seeded");
} catch {
  console.error("⚠️  Seeding failed (you can run manually: bun prisma/seed.ts)");
}

// Step 8: Create Supabase Storage bucket
console.log("\n📁 Setting up Supabase Storage...");
console.log("⚠️  Pastikan untuk membuat storage bucket di Supabase Dashboard:");
console.log("   1. Ke Storage → New bucket");
console.log('   2. Nama: "images"');
console.log("   3. Centang: Public bucket");
console.log("   4. Klik Create bucket");

console.log("\n🎉 Migrasi selesai!");
console.log("\n📋 Ringkasan:");
console.log("   ✅ Schema: PostgreSQL (Supabase)");
console.log("   ✅ Database: Synced");
console.log("   ✅ Data: Seeded");
console.log("   ✅ Backup SQLite schema: prisma/schema.sqlite.prisma");
console.log("\n🔄 Untuk kembali ke SQLite, jalankan: bun scripts/migrate-to-sqlite.ts");
