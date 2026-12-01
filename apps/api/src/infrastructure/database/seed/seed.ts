import * as bcrypt from 'bcrypt';
import { PrismaClient, ProductStatus, Role, UserStatus } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { title: 'Clothing', slug: 'clothing' },
  { title: 'Accessories', slug: 'accessories' },
  { title: 'Home', slug: 'home' },
  { title: 'Footwear', slug: 'footwear' },
  { title: 'Beauty', slug: 'beauty' },
];

const products = [
  ['Minimalist Chronograph', 'minimalist-chronograph', 'Accessories', 2890, 12],
  ['Urban Runner Sneakers', 'urban-runner-sneakers', 'Footwear', 3190, 8],
  ['Everyday Linen Shirt', 'everyday-linen-shirt', 'Clothing', 1890, 24],
  ['Form Lounge Chair', 'form-lounge-chair', 'Home', 12500, 4],
  ['Ceramic Table Lamp', 'ceramic-table-lamp', 'Home', 2150, 18],
  ['Canvas Market Tote', 'canvas-market-tote', 'Accessories', 780, 31],
  ['Daily Moisture Set', 'daily-moisture-set', 'Beauty', 1640, 16],
  ['Soft Knit Cardigan', 'soft-knit-cardigan', 'Clothing', 2790, 9],
] as const;

async function main() {
  const passwordHash = await bcrypt.hash('DemoSeller123!', 10);
  const seller = await prisma.user.upsert({
    where: { email: 'demo-seller@nexus.local' },
    update: { role: Role.seller, status: UserStatus.active },
    create: {
      email: 'demo-seller@nexus.local',
      passwordHash,
      name: 'Nexus Demo Seller',
      role: Role.seller,
      status: UserStatus.active,
    },
  });
  await prisma.user.upsert({
    where: { email: 'demo-buyer@nexus.local' },
    update: { role: Role.buyer, status: UserStatus.active },
    create: {
      email: 'demo-buyer@nexus.local',
      passwordHash,
      name: 'Nexus Demo Buyer',
      role: Role.buyer,
      status: UserStatus.active,
    },
  });
  await prisma.user.upsert({
    where: { email: 'demo-admin@nexus.local' },
    update: { role: Role.admin, status: UserStatus.active },
    create: {
      email: 'demo-admin@nexus.local',
      passwordHash,
      name: 'Nexus Demo Admin',
      role: Role.admin,
      status: UserStatus.active,
    },
  });

  const store = await prisma.store.upsert({
    where: { ownerId: seller.id },
    update: { name: 'Nexus Demo Store', slug: 'nexus-demo-store', isActive: true },
    create: { ownerId: seller.id, name: 'Nexus Demo Store', slug: 'nexus-demo-store', isActive: true },
  });

  const categoryBySlug = new Map<string, number>();
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { title: category.title, isActive: true },
      create: category,
    });
    categoryBySlug.set(category.slug, record.id);
  }

  for (const [index, [title, slug, categorySlug, price, stock]] of products.entries()) {
    const product = await prisma.product.upsert({
      where: { slug },
      update: { title, description: `${title} from the Nexus demo catalog.`, status: ProductStatus.approved, storeId: store.id },
      create: {
        storeId: store.id,
        title,
        slug,
        description: `${title} from the Nexus demo catalog.`,
        status: ProductStatus.approved,
      },
    });
    const categoryId = categoryBySlug.get(categorySlug.toLowerCase());
    if (categoryId !== undefined) {
      await prisma.productCategory.upsert({
        where: { productId_categoryId: { productId: product.id, categoryId } },
        update: {},
        create: { productId: product.id, categoryId },
      });
    }
    const variant = await prisma.productVariant.upsert({
      where: { sku: `NEXUS-DEMO-${index + 1}` },
      update: { productId: product.id, price, currency: 'UAH', isDefault: true, isActive: true },
      create: {
        productId: product.id,
        sku: `NEXUS-DEMO-${index + 1}`,
        price,
        currency: 'UAH',
        isDefault: true,
        isActive: true,
      },
    });
    await prisma.inventory.upsert({
      where: { variantId: variant.id },
      update: { quantity: stock },
      create: { variantId: variant.id, quantity: stock },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
