import { PrismaClient, UserRole, OrderStatus, PaymentStatus } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding for TechStore...");

  // Clear existing records in logical dependency order
  await prisma.auditLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productReview.deleteMany();
  await prisma.productSpecification.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.address.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.coupon.deleteMany();

  console.log("🧹 Cleaned database tables.");

  // ============================================================================
  // 1. SEED USERS & CREDENTIALS (Argon2id Hash)
  // ============================================================================
  const adminPasswordHash = await argon2.hash("SuperSecureAdmin123!#", {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const customerPasswordHash = await argon2.hash("CustomerPassword123!#", {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const superAdmin = await prisma.user.create({
    data: {
      email: "superadmin@techstore.com",
      name: "Marcus Vance",
      passwordHash: adminPasswordHash,
      role: UserRole.SUPER_ADMIN,
      isEmailVerified: true,
      twoFactorEnabled: true,
      phone: "+14155550190",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: "manager@techstore.com",
      name: "Elena Rostova",
      passwordHash: adminPasswordHash,
      role: UserRole.MANAGER,
      isEmailVerified: true,
      twoFactorEnabled: true,
      phone: "+14155550192",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80",
    },
  });

  const support = await prisma.user.create({
    data: {
      email: "support@techstore.com",
      name: "David Chen",
      passwordHash: adminPasswordHash,
      role: UserRole.SUPPORT,
      isEmailVerified: true,
      twoFactorEnabled: true,
      phone: "+14155550195",
    },
  });

  const editor = await prisma.user.create({
    data: {
      email: "editor@techstore.com",
      name: "Sophia Martinez",
      passwordHash: adminPasswordHash,
      role: UserRole.CONTENT_EDITOR,
      isEmailVerified: true,
      twoFactorEnabled: true,
      phone: "+14155550197",
    },
  });

  const demoCustomer = await prisma.user.create({
    data: {
      email: "customer@techstore.com",
      name: "Alexander Wright",
      passwordHash: customerPasswordHash,
      role: UserRole.CUSTOMER,
      isEmailVerified: true,
      twoFactorEnabled: false,
      phone: "+14155550199",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
    },
  });

  console.log("👤 Created Admin and Customer accounts with Argon2id passwords.");

  // ============================================================================
  // 2. SEED BRANDS
  // ============================================================================
  const brandsData = [
    {
      name: "Apple",
      slug: "apple",
      description: "Pioneering premium smartphones, silicon workstations, and wearables.",
      logoUrl: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Samsung",
      slug: "samsung",
      description: "Cutting-edge OLED displays, Galaxy Ultra devices, and smart hardware.",
      logoUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Nothing",
      slug: "nothing",
      description: "Radical transparent industrial design with the illuminated Glyph Interface.",
      logoUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Sony",
      slug: "sony",
      description: "Industry-standard acoustic engineering, noise canceling, and imaging.",
      logoUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Dell",
      slug: "dell",
      description: "High-performance precision XPS laptops with infinity edge displays.",
      logoUrl: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Bose",
      slug: "bose",
      description: "Pioneering spatial audio, premium comfort, and acoustic immersion.",
      logoUrl: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Keychron",
      slug: "keychron",
      description: "Enthusiast-grade CNC custom mechanical keyboards with wireless connectivity.",
      logoUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=128&q=80",
    },
    {
      name: "Anker",
      slug: "anker",
      description: "High-wattage GaN charging technology, smart power banks, and desk hubs.",
      logoUrl: "https://images.unsplash.com/photo-1622445262464-84b14e0745b1?auto=format&fit=crop&w=128&q=80",
    },
  ];

  const brands: Record<string, string> = {};
  for (const b of brandsData) {
    const created = await prisma.brand.create({ data: b });
    brands[b.slug] = created.id;
  }

  console.log(`🏢 Created ${Object.keys(brands).length} hardware brands.`);

  // ============================================================================
  // 3. SEED CATEGORIES
  // ============================================================================
  const categoriesData = [
    {
      name: "Smartphones & Foldables",
      slug: "smartphones",
      description: "Flagship 3nm mobile silicon, pro camera sensors, and aerospace materials.",
      imageUrl: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Laptops & Computers",
      slug: "laptops",
      description: "Ultraportable creator notebooks and high-throughput workstations.",
      imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Tablets & E-Readers",
      slug: "tablets",
      description: "Tandem OLED displays, precision stylus support, and ultrathin profiles.",
      imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Audio & Headphones",
      slug: "audio",
      description: "Audiophile-grade ANC over-ears, lossless earbuds, and spatial sound.",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Smartwatches & Wearables",
      slug: "wearables",
      description: "Titanium dive computers, dual-frequency GPS, and ECG health sensors.",
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Accessories & Power",
      slug: "accessories",
      description: "GaN fast chargers, mechanical keyboards, magnetic docks, and cables.",
      imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const categories: Record<string, string> = {};
  for (const c of categoriesData) {
    const created = await prisma.category.create({ data: c });
    categories[c.slug] = created.id;
  }

  console.log(`📁 Created ${Object.keys(categories).length} product categories.`);

  // ============================================================================
  // 4. SEED DETAILED PRODUCTS, VARIANTS & SPECIFICATIONS
  // ============================================================================

  // Product 1: iPhone 16 Pro Max
  const iphone = await prisma.product.create({
    data: {
      title: "Apple iPhone 16 Pro Max",
      slug: "apple-iphone-16-pro-max",
      subtitle: "Grade 5 Titanium with Apple A18 Pro 3nm Silicon",
      description:
        "Engineered with Grade 5 Titanium, the iPhone 16 Pro Max delivers the thinnest borders on any Apple display, unprecedented battery endurance, Camera Control tactile button, and 4K 120 fps Dolby Vision capture.",
      brandId: brands["apple"],
      categoryId: categories["smartphones"],
      basePrice: 119900,
      isFeatured: true,
      isPublished: true,
      rating: 4.9,
      reviewCount: 142,
      tags: ["apple", "iphone", "5g", "titanium", "oled", "a18-pro"],
      seoTitle: "Buy iPhone 16 Pro Max — Apple Flagship Smartphone | TechStore",
      seoDescription: "Order the new iPhone 16 Pro Max in Desert Titanium, Natural, Black, and White with fast encrypted checkout.",
      variants: {
        create: [
          {
            sku: "IP16PM-NAT-256",
            name: "Natural Titanium / 256GB",
            price: 119900,
            compareAtPrice: 129900,
            stock: 45,
            color: "Natural Titanium",
            storage: "256GB",
            ram: "8GB",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80",
              "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "IP16PM-DES-512",
            name: "Desert Titanium / 512GB",
            price: 139900,
            compareAtPrice: 149900,
            stock: 30,
            color: "Desert Titanium",
            storage: "512GB",
            ram: "8GB",
            images: [
              "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "IP16PM-BLK-1TB",
            name: "Black Titanium / 1TB",
            price: 159900,
            compareAtPrice: 169900,
            stock: 18,
            color: "Black Titanium",
            storage: "1TB",
            ram: "8GB",
            images: [
              "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Performance", name: "Processor", value: "Apple A18 Pro (6-core CPU, 6-core GPU, 16-core NPU)", order: 1 },
          { group: "Display", name: "Screen Size & Type", value: "6.9-inch Super Retina XDR OLED (2868 x 1320 at 460 ppi, ProMotion 120Hz)", order: 2 },
          { group: "Display", name: "Peak Brightness", value: "2000 nits outdoor peak, 1 nit minimum", order: 3 },
          { group: "Camera", name: "Optics System", value: "48MP Fusion + 48MP Ultra Wide + 12MP 5x Telephoto with Tetraprism", order: 4 },
          { group: "Battery & Charging", name: "Video Playback", value: "Up to 33 hours", order: 5 },
          { group: "Materials", name: "Chassis", value: "Grade 5 Titanium with micro-blasted finish", order: 6 },
        ],
      },
    },
  });

  // Product 2: Samsung Galaxy S24 Ultra
  const s24Ultra = await prisma.product.create({
    data: {
      title: "Samsung Galaxy S24 Ultra",
      slug: "samsung-galaxy-s24-ultra",
      subtitle: "Titanium Frame with Snapdragon 8 Gen 3 for Galaxy and S Pen",
      description:
        "The ultimate Android flagship with flat 2600-nit Dynamic AMOLED 2X display, Corning Gorilla Armor anti-reflective glass, 200MP camera system with Quad Tele 100x Space Zoom, and built-in Galaxy AI.",
      brandId: brands["samsung"],
      categoryId: categories["smartphones"],
      basePrice: 129900,
      isFeatured: true,
      isPublished: true,
      rating: 4.8,
      reviewCount: 98,
      tags: ["samsung", "galaxy", "android", "s-pen", "snapdragon", "200mp"],
      seoTitle: "Samsung Galaxy S24 Ultra 5G — Official TechStore",
      seoDescription: "Shop the Samsung Galaxy S24 Ultra with Snapdragon 8 Gen 3, titanium armor, and embedded S-Pen.",
      variants: {
        create: [
          {
            sku: "S24U-GRY-256",
            name: "Titanium Gray / 256GB / 12GB RAM",
            price: 129900,
            compareAtPrice: 139900,
            stock: 35,
            color: "Titanium Gray",
            storage: "256GB",
            ram: "12GB",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=1000&q=80",
              "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "S24U-BLK-512",
            name: "Titanium Black / 512GB / 12GB RAM",
            price: 141900,
            compareAtPrice: 151900,
            stock: 22,
            color: "Titanium Black",
            storage: "512GB",
            ram: "12GB",
            images: [
              "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Performance", name: "Chipset", value: "Qualcomm Snapdragon 8 Gen 3 for Galaxy (4nm)", order: 1 },
          { group: "Display", name: "Display", value: "6.8-inch Dynamic AMOLED 2X, 3120 x 1440 QHD+, 1-120Hz LTPO", order: 2 },
          { group: "Display", name: "Cover Glass", value: "Corning Gorilla Armor (75% reflection reduction)", order: 3 },
          { group: "Camera", name: "Main Sensor", value: "200MP OIS Wide + 50MP 5x Optical + 10MP 3x + 12MP Ultra-Wide", order: 4 },
          { group: "Battery & Charging", name: "Battery", value: "5000 mAh with 45W wired and 15W wireless", order: 5 },
        ],
      },
    },
  });

  // Product 3: MacBook Pro 16" (M3 Max)
  const macbookPro = await prisma.product.create({
    data: {
      title: "Apple MacBook Pro 16\" (M3 Max)",
      slug: "apple-macbook-pro-16-m3-max",
      subtitle: "16-core CPU, 40-core GPU, Up to 128GB Unified Memory",
      description:
        "The MacBook Pro 16-inch with M3 Max is a performance behemoth for extreme workflows: compiling millions of lines of code, training local LLMs, and rendering complex 3D scenes. Finished in stunning anodized Space Black.",
      brandId: brands["apple"],
      categoryId: categories["laptops"],
      basePrice: 349900,
      isFeatured: true,
      isPublished: true,
      rating: 5.0,
      reviewCount: 67,
      tags: ["apple", "macbook", "m3-max", "laptop", "silicon", "pro-workstation"],
      seoTitle: "MacBook Pro 16 M3 Max — Creator Workstation | TechStore",
      seoDescription: "Order the 16-inch MacBook Pro with M3 Max chip in Space Black with next-day secure shipping.",
      variants: {
        create: [
          {
            sku: "MBP16-BLK-36-1TB",
            name: "Space Black / 36GB RAM / 1TB SSD",
            price: 349900,
            compareAtPrice: 369900,
            stock: 20,
            color: "Space Black",
            storage: "1TB",
            ram: "36GB",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80",
              "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "MBP16-BLK-48-2TB",
            name: "Space Black / 48GB RAM / 2TB SSD",
            price: 399900,
            compareAtPrice: 429900,
            stock: 12,
            color: "Space Black",
            storage: "2TB",
            ram: "48GB",
            images: [
              "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "MBP16-SLV-128-4TB",
            name: "Silver / 128GB RAM / 4TB SSD (Extreme Edition)",
            price: 549900,
            stock: 5,
            color: "Silver",
            storage: "4TB",
            ram: "128GB",
            images: [
              "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Performance", name: "Silicon", value: "Apple M3 Max (16-core CPU, 40-core GPU, 16-core Neural Engine)", order: 1 },
          { group: "Performance", name: "Memory Bandwidth", value: "400GB/s unified memory bandwidth", order: 2 },
          { group: "Display", name: "Liquid Retina XDR", value: "16.2-inch 3456 x 2234, 1600 nits HDR peak, 1000 nits sustained, 120Hz ProMotion", order: 3 },
          { group: "Connectivity", name: "Ports", value: "3x Thunderbolt 4, HDMI 2.1, SDXC card slot, MagSafe 3, 3.5mm headphone jack", order: 4 },
          { group: "Battery", name: "Capacity", value: "100-watt-hour lithium-polymer, up to 22 hours runtime", order: 5 },
        ],
      },
    },
  });

  // Product 4: Dell XPS 16 (9640)
  const dellXps = await prisma.product.create({
    data: {
      title: "Dell XPS 16 (9640)",
      slug: "dell-xps-16-9640",
      subtitle: "Intel Core Ultra 9 with NVIDIA GeForce RTX 4070 & 4K OLED",
      description:
        "Crafted from CNC aluminum and Gorilla Glass 3, the Dell XPS 16 features an invisible haptic glass touchpad, capacitive touch function keys, and a breathtaking 4K+ OLED infinity display.",
      brandId: brands["dell"],
      categoryId: categories["laptops"],
      basePrice: 289900,
      isFeatured: false,
      isPublished: true,
      rating: 4.7,
      reviewCount: 41,
      tags: ["dell", "xps", "intel", "rtx4070", "oled", "windows"],
      variants: {
        create: [
          {
            sku: "XPS16-SLV-32-1TB",
            name: "Platinum Silver / 32GB RAM / 1TB SSD / RTX 4070",
            price: 289900,
            compareAtPrice: 309900,
            stock: 15,
            color: "Platinum Silver",
            storage: "1TB",
            ram: "32GB",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Performance", name: "Processor", value: "Intel Core Ultra 9 185H (16 Cores, up to 5.1 GHz, Intel AI Boost NPU)", order: 1 },
          { group: "Performance", name: "Graphics", value: "NVIDIA GeForce RTX 4070 Laptop GPU 8GB GDDR6 (60W TGP)", order: 2 },
          { group: "Display", name: "Display", value: "16.3-inch 4K+ (3840 x 2400) OLED Touch, 400-nit, 100% DCI-P3", order: 3 },
          { group: "Battery", name: "Battery", value: "99.5 Whr battery with 130W USB-C fast power adapter", order: 4 },
        ],
      },
    },
  });

  // Product 5: Nothing Phone (2)
  const nothingPhone = await prisma.product.create({
    data: {
      title: "Nothing Phone (2)",
      slug: "nothing-phone-2",
      subtitle: "Iconic Transparent Glass Architecture with Glyph Interface",
      description:
        "Nothing Phone (2) introduces a refined transparent back glass with customizable Glyph Interface LED lighting, Snapdragon 8+ Gen 1 flagship performance, and clean Nothing OS 2.5.",
      brandId: brands["nothing"],
      categoryId: categories["smartphones"],
      basePrice: 69900,
      isFeatured: true,
      isPublished: true,
      rating: 4.8,
      reviewCount: 84,
      tags: ["nothing", "glyph", "transparent", "android", "snapdragon"],
      variants: {
        create: [
          {
            sku: "NP2-GRY-12-256",
            name: "Dark Gray / 12GB RAM / 256GB",
            price: 69900,
            compareAtPrice: 74900,
            stock: 50,
            color: "Dark Gray",
            storage: "256GB",
            ram: "12GB",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "NP2-WHT-12-512",
            name: "White / 12GB RAM / 512GB",
            price: 79900,
            compareAtPrice: 84900,
            stock: 32,
            color: "White",
            storage: "512GB",
            ram: "12GB",
            images: [
              "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Performance", name: "Processor", value: "Qualcomm Snapdragon 8+ Gen 1 (4nm TSMC)", order: 1 },
          { group: "Display", name: "Screen", value: "6.7-inch Flexible LTPO OLED (1-120Hz, 1600 nits peak, HDR10+)", order: 2 },
          { group: "Lighting", name: "Glyph Matrix", value: "33 individual addressable LED zones with countdown timer support", order: 3 },
          { group: "Camera", name: "Dual Camera", value: "50MP Sony IMX890 OIS + 50MP Samsung JN1 Ultra-wide", order: 4 },
        ],
      },
    },
  });

  // Product 6: Sony WH-1000XM5
  const sonyHeadphones = await prisma.product.create({
    data: {
      title: "Sony WH-1000XM5 Wireless Headphones",
      slug: "sony-wh-1000xm5",
      subtitle: "Industry-Leading Active Noise Canceling with 8 Microphones & LDAC",
      description:
        "Equipped with two processors and eight microphones, the WH-1000XM5 delivers unprecedented noise cancellation, crystal clear hands-free calling with 4 beamforming mics, and 30 hours of battery life.",
      brandId: brands["sony"],
      categoryId: categories["audio"],
      basePrice: 39900,
      isFeatured: true,
      isPublished: true,
      rating: 4.9,
      reviewCount: 215,
      tags: ["sony", "audio", "anc", "bluetooth", "ldac", "wireless"],
      variants: {
        create: [
          {
            sku: "WHXM5-BLK",
            name: "Black",
            price: 39900,
            compareAtPrice: 42900,
            stock: 60,
            color: "Black",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "WHXM5-SLV",
            name: "Silver",
            price: 39900,
            compareAtPrice: 42900,
            stock: 40,
            color: "Silver",
            images: [
              "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "WHXM5-BLU",
            name: "Midnight Blue",
            price: 39900,
            compareAtPrice: 42900,
            stock: 25,
            color: "Midnight Blue",
            images: [
              "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Acoustics", name: "Driver Unit", value: "30mm precision-engineered carbon fiber composite dome", order: 1 },
          { group: "ANC", name: "Processor", value: "Dual processors (HD Noise Canceling Processor QN1 + Integrated Processor V1)", order: 2 },
          { group: "Battery", name: "Playtime", value: "Up to 30 hours with ANC on, 3-minute charge gives 3 hours playback", order: 3 },
          { group: "Codecs", name: "Bluetooth Support", value: "LDAC, AAC, SBC with Hi-Res Audio Wireless certification", order: 4 },
        ],
      },
    },
  });

  // Product 7: Apple Watch Ultra 2
  const appleWatch = await prisma.product.create({
    data: {
      title: "Apple Watch Ultra 2",
      slug: "apple-watch-ultra-2",
      subtitle: "49mm Aerospace Titanium with 3000-Nit Display and S9 SiP",
      description:
        "The most rugged and capable Apple Watch ever. Designed for endurance athletes, outdoor adventurers, and ocean divers with a 49mm titanium case, precision dual-frequency GPS, and up to 72 hours of battery in Low Power Mode.",
      brandId: brands["apple"],
      categoryId: categories["wearables"],
      basePrice: 79900,
      isFeatured: true,
      isPublished: true,
      rating: 4.9,
      reviewCount: 78,
      tags: ["apple", "watch", "ultra", "titanium", "gps", "dive"],
      variants: {
        create: [
          {
            sku: "AWU2-OCN-BLU",
            name: "Natural Titanium / Blue Ocean Band",
            price: 79900,
            compareAtPrice: 84900,
            stock: 30,
            color: "Natural Titanium",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "AWU2-ALP-ORG",
            name: "Natural Titanium / Orange Alpine Loop",
            price: 79900,
            compareAtPrice: 84900,
            stock: 25,
            color: "Orange Alpine",
            images: [
              "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Display", name: "Brightness", value: "3000 nits Always-On Retina OLED display", order: 1 },
          { group: "Durability", name: "Water Resistance", value: "100m water resistant, EN13319 certified for recreational scuba to 40m", order: 2 },
          { group: "Sensors", name: "Health & Navigation", value: "Depth gauge, water temperature sensor, ECG, Blood Oxygen, dual-frequency GPS", order: 3 },
          { group: "Battery", name: "Run Time", value: "Up to 36 hours regular use, up to 72 hours in Low Power Mode", order: 4 },
        ],
      },
    },
  });

  // Product 8: iPad Pro 13" (M4)
  const ipadPro = await prisma.product.create({
    data: {
      title: "Apple iPad Pro 13\" (M4)",
      slug: "apple-ipad-pro-13-m4",
      subtitle: "Breakthrough Tandem Ultra Retina XDR OLED in a 5.1mm Thin Enclosure",
      description:
        "The thinnest Apple product ever made at just 5.1mm. Packed with the groundbreaking M4 chip, Ultra Retina XDR display using state-of-the-art tandem OLED technology, and pro creator capability.",
      brandId: brands["apple"],
      categoryId: categories["tablets"],
      basePrice: 129900,
      isFeatured: false,
      isPublished: true,
      rating: 4.8,
      reviewCount: 52,
      tags: ["apple", "ipad", "m4", "oled", "tablet", "creator"],
      variants: {
        create: [
          {
            sku: "IPAD13-BLK-256",
            name: "Space Black / 256GB / Wi-Fi",
            price: 129900,
            stock: 28,
            color: "Space Black",
            storage: "256GB",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "IPAD13-SLV-512",
            name: "Silver / 512GB / Wi-Fi + Cellular 5G",
            price: 169900,
            stock: 14,
            color: "Silver",
            storage: "512GB",
            images: [
              "https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Performance", name: "Chip", value: "Apple M4 (9-core CPU, 10-core GPU with hardware ray tracing, 16-core NPU)", order: 1 },
          { group: "Display", name: "Tandem OLED", value: "13-inch Ultra Retina XDR (2752 x 2064, 1600 nits HDR peak, 1000 nits full screen)", order: 2 },
          { group: "Form Factor", name: "Thickness & Weight", value: "5.1mm ultra-thin, 579 grams", order: 3 },
        ],
      },
    },
  });

  // Product 9: Keychron Q1 Pro Wireless Custom Mechanical Keyboard
  const keychronKeyboard = await prisma.product.create({
    data: {
      title: "Keychron Q1 Pro Wireless Custom Mechanical Keyboard",
      slug: "keychron-q1-pro-wireless-custom-keyboard",
      subtitle: "Full CNC Aluminum 75% Layout with Double-Gasket Design & QMK/VIA",
      description:
        "A groundbreaking full metal wireless custom mechanical keyboard. Machined from 6063 aluminum, double-gasket acoustic dampening, hot-swappable switches, and seamless Bluetooth 5.1 multi-device switching.",
      brandId: brands["keychron"],
      categoryId: categories["accessories"],
      basePrice: 19900,
      isFeatured: false,
      isPublished: true,
      rating: 4.9,
      reviewCount: 39,
      tags: ["keychron", "keyboard", "mechanical", "aluminum", "qmk", "bluetooth"],
      variants: {
        create: [
          {
            sku: "KQ1P-BLK-RED",
            name: "Carbon Black / Keychron K Pro Red (Linear)",
            price: 19900,
            compareAtPrice: 21900,
            stock: 45,
            color: "Carbon Black",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80",
            ],
          },
          {
            sku: "KQ1P-SLV-BRN",
            name: "Silver Grey / Keychron K Pro Brown (Tactile)",
            price: 19900,
            compareAtPrice: 21900,
            stock: 35,
            color: "Silver Grey",
            images: [
              "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Build", name: "Case Material", value: "Full CNC machined 6063 aluminum body with anodized and sandblasted finish", order: 1 },
          { group: "Acoustics", name: "Mounting Style", value: "Double-Gasket Design with sound-absorbing foam and silicone pads", order: 2 },
          { group: "Software", name: "Firmware", value: "Open-source QMK and VIA web configurator compatible", order: 3 },
          { group: "Connectivity", name: "Interface", value: "Bluetooth 5.1 (up to 3 devices) and Type-C wired (1000Hz polling)", order: 4 },
        ],
      },
    },
  });

  // Product 10: Anker Prime 27,650mAh Power Bank (250W)
  const ankerPowerBank = await prisma.product.create({
    data: {
      title: "Anker Prime 27,650mAh Power Bank (250W)",
      slug: "anker-prime-27650mah-power-bank-250w",
      subtitle: "Multi-Device Ultra-Fast GaN Charger with Smart Digital Display",
      description:
        "The fastest multi-port portable charger in the world. Outputting up to 250W across two USB-C and one USB-A ports, fast charges a 16-inch MacBook Pro to 50% in 28 minutes. Features an interactive smart status display and Bluetooth app integration.",
      brandId: brands["anker"],
      categoryId: categories["accessories"],
      basePrice: 17900,
      isFeatured: false,
      isPublished: true,
      rating: 4.8,
      reviewCount: 89,
      tags: ["anker", "powerbank", "fast-charge", "gan", "usb-c", "macbook"],
      variants: {
        create: [
          {
            sku: "ANK-PRIME-250W",
            name: "Anker Prime 250W / Black",
            price: 17900,
            compareAtPrice: 19900,
            stock: 80,
            color: "Black",
            isDefault: true,
            images: [
              "https://images.unsplash.com/photo-1622445262464-84b14e0745b1?auto=format&fit=crop&w=1000&q=80",
            ],
          },
        ],
      },
      specifications: {
        create: [
          { group: "Power", name: "Total Output", value: "250W maximum combined output (140W max single port)", order: 1 },
          { group: "Capacity", name: "Battery Cell", value: "27,650 mAh (99.54Wh airline safe under TSA regulations)", order: 2 },
          { group: "Recharge", name: "Input Speed", value: "170W dual USB-C ultra-fast recharge in 37 minutes", order: 3 },
          { group: "Display", name: "Smart Screen", value: "TFT color display showing real-time wattage, battery health, and cycle count", order: 4 },
        ],
      },
    },
  });

  console.log("📱 Seeded 10 realistic flagship hardware products with variants and specs.");

  // ============================================================================
  // 5. SEED VERIFIED CUSTOMER REVIEWS
  // ============================================================================
  await prisma.productReview.createMany({
    data: [
      {
        productId: iphone.id,
        userId: demoCustomer.id,
        rating: 5,
        title: "Unbelievable battery life & thermals",
        comment:
          "The titanium chassis feels featherweight compared to previous stainless steel models. The A18 Pro renders 4K timeline previews in DaVinci Resolve without breaking a sweat.",
        isVerifiedPurchase: true,
        isApproved: true,
      },
      {
        productId: macbookPro.id,
        userId: demoCustomer.id,
        rating: 5,
        title: "The holy grail of developer laptops",
        comment:
          "Compiling a massive Next.js + NestJS monorepo in seconds. Zero fan noise during 8-hour coding sessions. The Space Black finish resists fingerprints remarkably well.",
        isVerifiedPurchase: true,
        isApproved: true,
      },
      {
        productId: sonyHeadphones.id,
        userId: demoCustomer.id,
        rating: 5,
        title: "ANC cuts out entire train cabins",
        comment:
          "Easily the best noise cancelling headphones available. The call quality in windy conditions is pristine thanks to the 4 beamforming microphones.",
        isVerifiedPurchase: true,
        isApproved: true,
      },
    ],
  });

  console.log("⭐ Seeded verified product reviews.");

  // ============================================================================
  // 6. SEED PROMO COUPONS
  // ============================================================================
  await prisma.coupon.createMany({
    data: [
      {
        code: "TECH10",
        discountPercent: 10,
        minSpend: 10000, // $100 min
        maxUses: 500,
        usedCount: 14,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        isActive: true,
      },
      {
        code: "LAUNCH50",
        discountAmount: 5000, // $50 off
        minSpend: 50000, // $500 min
        maxUses: 200,
        usedCount: 8,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        isActive: true,
      },
    ],
  });

  console.log("🏷️ Seeded promotional discount coupons.");

  // ============================================================================
  // 7. SEED INITIAL ORDERS & AUDIT LOGS
  // ============================================================================
  const iphoneVariant = await prisma.productVariant.findFirst({
    where: { productId: iphone.id },
  });

  if (iphoneVariant) {
    const demoOrder = await prisma.order.create({
      data: {
        orderNumber: "ORD-2026-9042",
        userId: demoCustomer.id,
        status: OrderStatus.PAID,
        paymentStatus: PaymentStatus.SUCCEEDED,
        currency: "usd",
        subtotal: iphoneVariant.price,
        discount: 0,
        shippingFee: 0,
        tax: 9890,
        total: iphoneVariant.price + 9890,
        shippingAddress: {
          fullName: "Alexander Wright",
          line1: "500 Howard Street, Suite 400",
          city: "San Francisco",
          state: "CA",
          postalCode: "94105",
          country: "US",
          phone: "+14155550199",
        },
        stripePaymentIntentId: "pi_3NmockPaymentIntentId123456",
        stripeSessionId: "cs_test_mockCheckoutSessionId7890",
        trackingNumber: "1Z9999999999999999",
        carrier: "UPS Express Saver",
        items: {
          create: [
            {
              variantId: iphoneVariant.id,
              productTitle: iphone.title,
              variantName: iphoneVariant.name,
              price: iphoneVariant.price,
              quantity: 1,
              imageUrl: iphoneVariant.images[0],
            },
          ],
        },
      },
    });

    // Seed audit trail
    await prisma.auditLog.create({
      data: {
        actorId: superAdmin.id,
        actorEmail: superAdmin.email,
        action: "ORDER_STATUS_CHANGED",
        resource: "Order",
        resourceId: demoOrder.id,
        ipAddress: "127.0.0.1",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0.0.0",
        details: {
          previousStatus: "PENDING",
          newStatus: "PAID",
          orderNumber: demoOrder.orderNumber,
        },
      },
    });
  }

  console.log("📦 Seeded sample order and cryptographic audit log entry.");
  console.log("✅ Database seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
