export type Role = 'buyer' | 'seller' | 'admin';

export type Product = {
  id: number;
  title: string;
  slug: string;
  category: string;
  categoryId?: number;
  store: string;
  price: number;
  oldPrice?: number;
  rating: number;
  stock: number;
  image: string;
  colors: string[];
  status: 'approved' | 'pending' | 'rejected';
};

export type Row = {
  id: string;
  title: string;
  detail: string;
  status: string;
  value: string;
};

export const images = [
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
];

export const products: Product[] = [
  {
    id: 1,
    title: 'Minimalist Chronograph',
    slug: 'minimalist-chronograph',
    category: 'Accessories',
    store: 'North Studio',
    price: 2890,
    oldPrice: 3490,
    rating: 4.9,
    stock: 12,
    image: images[0],
    colors: ['Black', 'Silver'],
    status: 'approved',
  },
  {
    id: 2,
    title: 'Urban Runner Sneakers',
    slug: 'urban-runner-sneakers',
    category: 'Footwear',
    store: 'Motion Lab',
    price: 3190,
    rating: 4.8,
    stock: 8,
    image: images[1],
    colors: ['White', 'Green'],
    status: 'approved',
  },
  {
    id: 3,
    title: 'Everyday Linen Shirt',
    slug: 'everyday-linen-shirt',
    category: 'Clothing',
    store: 'Atelier 17',
    price: 1890,
    rating: 4.7,
    stock: 24,
    image: images[2],
    colors: ['Sand', 'White', 'Blue'],
    status: 'approved',
  },
  {
    id: 4,
    title: 'Form Lounge Chair',
    slug: 'form-lounge-chair',
    category: 'Home',
    store: 'Oak & Form',
    price: 12500,
    oldPrice: 14900,
    rating: 4.9,
    stock: 4,
    image: images[3],
    colors: ['Natural', 'Walnut'],
    status: 'approved',
  },
  {
    id: 5,
    title: 'Ceramic Table Lamp',
    slug: 'ceramic-table-lamp',
    category: 'Home',
    store: 'Moss House',
    price: 2150,
    rating: 4.6,
    stock: 18,
    image: images[4],
    colors: ['Ivory'],
    status: 'approved',
  },
  {
    id: 6,
    title: 'Canvas Market Tote',
    slug: 'canvas-market-tote',
    category: 'Accessories',
    store: 'Atelier 17',
    price: 780,
    rating: 4.8,
    stock: 31,
    image: images[5],
    colors: ['Natural', 'Olive'],
    status: 'approved',
  },
  {
    id: 7,
    title: 'Daily Moisture Set',
    slug: 'daily-moisture-set',
    category: 'Beauty',
    store: 'Kind Skin',
    price: 1640,
    oldPrice: 1980,
    rating: 4.5,
    stock: 16,
    image: images[6],
    colors: ['Standard'],
    status: 'approved',
  },
  {
    id: 8,
    title: 'Soft Knit Cardigan',
    slug: 'soft-knit-cardigan',
    category: 'Clothing',
    store: 'North Studio',
    price: 2790,
    rating: 4.7,
    stock: 9,
    image: images[7],
    colors: ['Oat', 'Charcoal'],
    status: 'approved',
  },
];

export const categories = [
  'All products',
  'Clothing',
  'Accessories',
  'Home',
  'Footwear',
  'Beauty',
];

export const adminRows: Row[] = [
  {
    id: '#P-1042',
    title: 'Minimalist Chronograph',
    detail: 'North Studio',
    status: 'approved',
    value: '2,890 UAH',
  },
  {
    id: '#P-1041',
    title: 'Daily Moisture Set',
    detail: 'Kind Skin',
    status: 'pending',
    value: '1,640 UAH',
  },
  {
    id: '#P-1040',
    title: 'Canvas Market Tote',
    detail: 'Atelier 17',
    status: 'approved',
    value: '780 UAH',
  },
  {
    id: '#P-1039',
    title: 'Form Lounge Chair',
    detail: 'Oak & Form',
    status: 'rejected',
    value: '12,500 UAH',
  },
];

export function money(value: number) {
  return `${value.toLocaleString('uk-UA')} UAH`;
}
