import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data (order matters due to foreign keys)
  await prisma.stockMovement.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.storeSettings.deleteMany();

  // Create categories
  const dapur = await prisma.category.create({
    data: { name: "Dapur", slug: "dapur", isActive: true },
  });
  const kebersihan = await prisma.category.create({
    data: { name: "Kebersihan", slug: "kebersihan", isActive: true },
  });
  const makanan = await prisma.category.create({
    data: { name: "Makanan", slug: "makanan", isActive: true },
  });
  const perawatan = await prisma.category.create({
    data: { name: "Perawatan", slug: "perawatan", isActive: true },
  });

  console.log("✅ Categories created");

  // Create products
  const now = new Date();
  const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
  const pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

  const products = [
    // Dapur
    {
      name: "Minyak Goreng 2L",
      slug: "minyak-goreng-2l",
      description: "Minyak goreng kualitas premium untuk memasak sehari-hari",
      categoryId: dapur.id,
      price: 35000,
      discountPrice: 30000,
      discountEndsAt: futureDate,
      stock: 50,
      isFeatured: true,
      imageUrl: "/products/minyak-goreng.png",
    },
    {
      name: "Beras Premium 5kg",
      slug: "beras-premium-5kg",
      description: "Beras premium pulen dan wangi, kemasan 5kg",
      categoryId: dapur.id,
      price: 75000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 30,
      isFeatured: true,
      imageUrl: "/products/beras-premium.png",
    },
    {
      name: "Gula Pasir 1kg",
      slug: "gula-pasir-1kg",
      description: "Gula pasir putih berkualitas",
      categoryId: dapur.id,
      price: 16000,
      discountPrice: 14000,
      discountEndsAt: pastDate, // Expired discount
      stock: 40,
      isFeatured: false,
      imageUrl: "/products/gula-pasir.png",
    },
    {
      name: "Kecap Manis 600ml",
      slug: "kecap-manis-600ml",
      description: "Kecap manis kental untuk bumbu masakan",
      categoryId: dapur.id,
      price: 18000,
      discountPrice: 15000,
      discountEndsAt: futureDate,
      stock: 35,
      isFeatured: false,
      imageUrl: "/products/kecap-manis.png",
    },
    // Kebersihan
    {
      name: "Sabun Cuci Piring 800ml",
      slug: "sabun-cuci-piring-800ml",
      description: "Sabun cuci piring anti lemak, lemon fresh",
      categoryId: kebersihan.id,
      price: 12000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 60,
      isFeatured: false,
      imageUrl: "/products/sabun-cuci-piring.png",
    },
    {
      name: "Pembersih Lantai 900ml",
      slug: "pembersih-lantai-900ml",
      description: "Pembersih lantai antibakteri, aroma lavender",
      categoryId: kebersihan.id,
      price: 15000,
      discountPrice: 13000,
      discountEndsAt: futureDate,
      stock: 45,
      isFeatured: true,
      imageUrl: "/products/pembersih-lantai.png",
    },
    {
      name: "Deterjen Bubuk 900g",
      slug: "deterjen-bubuk-900g",
      description: "Deterjen bubuk untuk cucian bersih maksimal",
      categoryId: kebersihan.id,
      price: 22000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 55,
      isFeatured: false,
      imageUrl: "/products/deterjen-bubuk.png",
    },
    {
      name: "Sapu Ijuk",
      slug: "sapu-ijuk",
      description: "Sapu ijuk tradisional untuk menyapu halaman dan lantai",
      categoryId: kebersihan.id,
      price: 25000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 20,
      isFeatured: false,
      imageUrl: "/products/sapu-ijuk.png",
    },
    // Makanan
    {
      name: "Mie Instan (5pcs)",
      slug: "mie-instan-5pcs",
      description: "Paket mie instan 5 pcs, pilihan rasa",
      categoryId: makanan.id,
      price: 13000,
      discountPrice: 11000,
      discountEndsAt: futureDate,
      stock: 100,
      isFeatured: true,
      imageUrl: "/products/mie-instan.png",
    },
    {
      name: "Teh Celup 25pcs",
      slug: "teh-celup-25pcs",
      description: "Teh celup aroma melati, 25 sachet",
      categoryId: makanan.id,
      price: 10000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 70,
      isFeatured: false,
      imageUrl: "/products/teh-celup.png",
    },
    {
      name: "Kopi Bubuk 200g",
      slug: "kopi-bubuk-200g",
      description: "Kopi bubuk robusta pilihan",
      categoryId: makanan.id,
      price: 28000,
      discountPrice: 24000,
      discountEndsAt: futureDate,
      stock: 40,
      isFeatured: false,
      imageUrl: "/products/kopi-bubuk.png",
    },
    {
      name: "Kerupuk 250g",
      slug: "kerupuk-250g",
      description: "Kerupuk udang renyah, 250g",
      categoryId: makanan.id,
      price: 15000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 50,
      isFeatured: false,
      imageUrl: "/products/kerupuk.png",
    },
    // Perawatan
    {
      name: "Sabun Mandi 400ml",
      slug: "sabun-mandi-400ml",
      description: "Sabun mandi cair dengan pelembab",
      categoryId: perawatan.id,
      price: 20000,
      discountPrice: 17000,
      discountEndsAt: futureDate,
      stock: 65,
      isFeatured: false,
      imageUrl: "/products/sabun-mandi.png",
    },
    {
      name: "Sampo 340ml",
      slug: "sampo-340ml",
      description: "Sampo anti ketombe, rambut sehat berkilau",
      categoryId: perawatan.id,
      price: 32000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 40,
      isFeatured: true,
      imageUrl: "/products/sampo.png",
    },
    {
      name: "Pasta Gigi 160g",
      slug: "pasta-gigi-160g",
      description: "Pasta gigi herbal untuk gigi sehat",
      categoryId: perawatan.id,
      price: 14000,
      discountPrice: 12000,
      discountEndsAt: pastDate, // Expired discount
      stock: 55,
      isFeatured: false,
      imageUrl: "/products/pasta-gigi.png",
    },
    {
      name: "Hand Sanitizer 500ml",
      slug: "hand-sanitizer-500ml",
      description: "Hand sanitizer 70% alkohol, membunuh 99.9% kuman",
      categoryId: perawatan.id,
      price: 35000,
      discountPrice: null,
      discountEndsAt: null,
      stock: 30,
      isFeatured: false,
      imageUrl: "/products/hand-sanitizer.png",
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log("✅ Products created");

  // Create banners
  const banners = [
    {
      imageUrl: "/banners/banner1.png",
      title: "Promo Bulan Ini",
      targetType: "none",
      targetValue: "",
      sortOrder: 0,
      isActive: true,
    },
    {
      imageUrl: "/banners/banner2.png",
      title: "Diskon Kebutuhan Dapur",
      targetType: "category",
      targetValue: "dapur",
      sortOrder: 1,
      isActive: true,
    },
    {
      imageUrl: "/banners/banner3.png",
      title: "Gratis Ongkir",
      targetType: "none",
      targetValue: "",
      sortOrder: 2,
      isActive: true,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.create({ data: banner });
  }

  console.log("✅ Banners created");

  // Create store settings
  await prisma.storeSettings.create({
    data: {
      storeName: "Toko Sejahtera",
      logoUrl: "/logo-toko.png",
      address: "Jl. Merdeka No. 10, Jakarta Selatan",
      latitude: -6.2088,
      longitude: 106.8456,
      whatsappNumber: "6281234567890",
      shippingRatePerKm: 5000,
      shippingMaxRadiusKm: 10,
      openTime: "08:00",
      closeTime: "21:00",
      isOpenOverride: null,
      paymentInfo:
        "Transfer BCA: 123-456-7890 a.n. Toko Sejahtera\nQRIS tersedia",
    },
  });

  console.log("✅ Store settings created");

  // Create some stock movements for initial stock
  const allProducts = await prisma.product.findMany();
  for (const product of allProducts) {
    if (product.stock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: "in",
          qty: product.stock,
          note: "Stok awal",
        },
      });
    }
  }

  console.log("✅ Stock movements created");
  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
