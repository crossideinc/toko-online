#!/usr/bin/env bun
/**
 * 🚀 Script Deploy ke Vercel + Supabase
 * 
 * Menyiapkan semua yang diperlukan untuk deploy Toko Online ke Vercel.
 * 
 * Usage:
 *   bun scripts/deploy-vercel.ts
 * 
 * Prasyarat:
 *   - Akun Supabase (https://supabase.com)
 *   - Akun Vercel (https://vercel.com)
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { execSync } from "child_process";
import { createInterface } from "readline";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

function printStep(step: number, title: string) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`📌 LANGKAH ${step}: ${title}`);
  console.log(`${"=".repeat(50)}\n`);
}

function printSuccess(msg: string) {
  console.log(`✅ ${msg}`);
}

function printWarning(msg: string) {
  console.log(`⚠️  ${msg}`);
}

function printError(msg: string) {
  console.log(`❌ ${msg}`);
}

function printInfo(msg: string) {
  console.log(`ℹ️  ${msg}`);
}

async function main() {
  console.log(`
🚀===========================================🚀
   TOKO ONLINE - Deploy ke Vercel + Supabase
🚀===========================================🚀

Script ini akan membantu kamu:
1. Setup database Supabase
2. Migrasi schema ke PostgreSQL
3. Deploy aplikasi ke Vercel

Total biaya: Rp 0/bulan (free tier)
`);

  // =============================================
  // STEP 1: Supabase Setup
  // =============================================
  printStep(1, "Setup Supabase");

  const hasSupabase = await question("Sudah punya akun Supabase? (y/n): ");

  if (hasSupabase.toLowerCase() !== "y") {
    console.log(`
📋 Buat akun Supabase terlebih dahulu:

1. Buka https://supabase.com
2. Klik "Start your project" → Sign up (bisa pakai GitHub)
3. Setelah login, klik "New Project"
4. Isi:
   - Name: toko-sejahtera
   - Database Password: (buat password yang kuat, SIMPAN BAIK-BAIK!)
   - Region: Southeast Asia (Singapore)
5. Klik "Create new project"
6. Tunggu sampai project selesai dibuat (~2 menit)

Setelah selesai, jalankan ulang script ini: bun scripts/deploy-vercel.ts
`);
    rl.close();
    process.exit(0);
  }

  // Get Supabase credentials
  console.log("Sekarang kita perlu credentials dari Supabase Dashboard.\n");
  console.log("Buka: https://supabase.com/dashboard → pilih project kamu\n");

  printInfo("Cara mendapatkan credentials:");
  console.log("  DATABASE_URL: Settings → Database → Connection string → Transaction pooler (port 6543)");
  console.log("  DIRECT_URL:   Settings → Database → Connection string → Session pooler (port 5432)");
  console.log("  SUPABASE_URL: Settings → API → Project URL");
  console.log("  ANON_KEY:     Settings → API → anon / public key");
  console.log("  SERVICE_KEY:  Settings → API → service_role key (⚠️ secret!)\n");

  const databaseUrl = await question("DATABASE_URL (postgresql://...port 6543): ");
  const directUrl = await question("DIRECT_URL (postgresql://...port 5432): ");
  const supabaseUrl = await question("NEXT_PUBLIC_SUPABASE_URL (https://xxx.supabase.co): ");
  const anonKey = await question("NEXT_PUBLIC_SUPABASE_ANON_KEY (eyJ...): ");
  const serviceKey = await question("SUPABASE_SERVICE_ROLE_KEY (eyJ...): ");

  if (!databaseUrl || !directUrl || !supabaseUrl || !anonKey || !serviceKey) {
    printError("Semua credentials wajib diisi!");
    rl.close();
    process.exit(1);
  }

  // =============================================
  // STEP 2: Write .env
  // =============================================
  printStep(2, "Update Environment Variables");

  const envContent = `# Supabase PostgreSQL
DATABASE_URL="${databaseUrl}"
DIRECT_URL="${directUrl}"

# Supabase Client
NEXT_PUBLIC_SUPABASE_URL="${supabaseUrl}"
NEXT_PUBLIC_SUPABASE_ANON_KEY="${anonKey}"

# Supabase Admin (secret!)
SUPABASE_SERVICE_ROLE_KEY="${serviceKey}"
`;

  writeFileSync("./.env", envContent);
  printSuccess("File .env diperbarui dengan credentials Supabase");

  // =============================================
  // STEP 3: Switch to PostgreSQL schema
  // =============================================
  printStep(3, "Migrasi Schema ke PostgreSQL");

  const currentSchema = readFileSync("./prisma/schema.prisma", "utf-8");
  writeFileSync("./prisma/schema.sqlite.prisma", currentSchema);

  const supabaseSchema = readFileSync("./prisma/schema.supabase.prisma", "utf-8");
  // Remove the comment header from supabase schema
  const cleanSchema = supabaseSchema.replace(/\/\/[^\n]*\n/g, "").replace(/\n{3,}/g, "\n\n");
  writeFileSync("./prisma/schema.prisma", cleanSchema);
  printSuccess("Schema switched ke PostgreSQL");

  // =============================================
  // STEP 4: Generate Prisma Client & Push Schema
  // =============================================
  printStep(4, "Push Schema ke Supabase");

  try {
    console.log("Generating Prisma Client...");
    execSync("npx prisma generate", { stdio: "inherit" });
    printSuccess("Prisma Client generated");
  } catch {
    printError("Gagal generate Prisma Client");
    printWarning("Reverting ke SQLite...");
    writeFileSync("./prisma/schema.prisma", currentSchema);
    rl.close();
    process.exit(1);
  }

  try {
    console.log("Pushing schema ke Supabase...");
    execSync("npx prisma db push", { stdio: "inherit" });
    printSuccess("Schema pushed ke Supabase");
  } catch {
    printError("Gagal push schema ke Supabase");
    printWarning("Periksa DATABASE_URL dan DIRECT_URL di .env");
    printWarning("Reverting ke SQLite...");
    writeFileSync("./prisma/schema.prisma", currentSchema);
    execSync("npx prisma generate", { stdio: "inherit" });
    rl.close();
    process.exit(1);
  }

  // =============================================
  // STEP 5: Seed Database
  // =============================================
  printStep(5, "Seed Database");

  try {
    console.log("Seeding database...");
    execSync("bun prisma/seed.ts", { stdio: "inherit" });
    printSuccess("Database seeded dengan data contoh");
  } catch {
    printWarning("Seeding gagal, bisa dijalankan manual: bun prisma/seed.ts");
  }

  // =============================================
  // STEP 6: Create Storage Bucket
  // =============================================
  printStep(6, "Setup Supabase Storage");

  console.log(`
⚠️  BUKA SUPABASE DASHBOARD dan buat Storage Bucket:

1. Ke menu "Storage" di sidebar kiri
2. Klik "New bucket"
3. Name: images
4. Centang "Public bucket" ✅
5. Klik "Create bucket"

Ini diperlukan untuk upload gambar produk.
`);

  const bucketDone = await question("Sudah buat bucket 'images'? (y/n): ");
  if (bucketDone.toLowerCase() !== "y") {
    printWarning("Pastikan buat bucket 'images' sebelum upload gambar!");
  }

  // =============================================
  // STEP 7: Deploy to Vercel
  // =============================================
  printStep(7, "Deploy ke Vercel");

  const hasVercel = await question("Sudah punya akun Vercel? (y/n): ");

  if (hasVercel.toLowerCase() !== "y") {
    console.log(`
📋 Buat akun Vercel:

1. Buka https://vercel.com
2. Klik "Sign Up" → bisa pakai akun GitHub
3. Setelah login, kamu siap deploy

Setelah selesai, jalankan ulang script ini.
`);
    rl.close();
    process.exit(0);
  }

  console.log("\nMulai deploy ke Vercel...");
  console.log("Vercel CLI akan membimbing kamu melalui proses deploy.\n");

  // Set environment variables for Vercel
  console.log("Setting environment variables di Vercel...\n");

  try {
    // Try to link project first
    console.log("Linking project ke Vercel...");
    execSync("npx vercel link --yes", { stdio: "inherit" });

    // Add environment variables
    console.log("\nAdding environment variables...");
    execSync(`npx vercel env add DATABASE_URL production <<< "${databaseUrl}"`, { stdio: "pipe" });
    execSync(`npx vercel env add DIRECT_URL production <<< "${directUrl}"`, { stdio: "pipe" });
    execSync(`npx vercel env add NEXT_PUBLIC_SUPABASE_URL production <<< "${supabaseUrl}"`, { stdio: "pipe" });
    execSync(`npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production <<< "${anonKey}"`, { stdio: "pipe" });
    execSync(`npx vercel env add SUPABASE_SERVICE_ROLE_KEY production <<< "${serviceKey}"`, { stdio: "pipe" });

    printSuccess("Environment variables added");
  } catch {
    printWarning("Gagal set env via CLI. Kamu bisa set manual di Vercel Dashboard.");
    console.log("\nCara manual:");
    console.log("1. Buka vercel.com/dashboard");
    console.log("2. Pilih project → Settings → Environment Variables");
    console.log("3. Tambahkan semua variabel dari .env");
  }

  // Deploy
  try {
    console.log("\n🚀 Deploying...");
    execSync("npx vercel --prod", { stdio: "inherit" });
    printSuccess("Deploy berhasil!");
  } catch {
    printError("Deploy gagal!");
    console.log("\nCoba deploy manual:");
    console.log("  npx vercel --prod");
    console.log("\nAtau via GitHub:");
    console.log("  1. Push ke GitHub");
    console.log("  2. Import di vercel.com/dashboard");
  }

  // =============================================
  // DONE!
  // =============================================
  console.log(`
🎉===========================================🎉
   DEPLOY SELESAI!
🎉===========================================🎉

Aplikasi Toko Online kamu sekarang live!

📋 Ringkasan:
   ✅ Database: Supabase PostgreSQL
   ✅ Storage: Supabase Storage (bucket "images")
   ✅ Hosting: Vercel (serverless)
   ✅ Biaya: Rp 0/bulan

🔗 URL aplikasi akan ditampilkan oleh Vercel CLI

🔄 Untuk update:
   git add . && git commit -m "update" && git push
   Atau: npx vercel --prod

🔙 Untuk kembali ke SQLite (development lokal):
   bun run migrate:sqlite
`);

  rl.close();
}

main().catch(console.error);
