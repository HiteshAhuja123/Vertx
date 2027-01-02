import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

// Single flag to toggle mock vs live Supabase data
// Set NEXT_PUBLIC_USE_MOCK_DATA=true in .env.local to force mock (localStorage) mode
const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

// Initialize real Supabase client only if keys are present AND mock mode is off
export const isSupabaseConfigured = !useMockData && !!(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as any);

// ==========================================
// HIGH-FIDELITY MOCK DATABASE FOR LOCAL TESTING
// ==========================================
// Matches the exact tables in our schema.sql to ensure identical behavior.
// Only used when isSupabaseConfigured === false (no Supabase keys).

interface MockProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'customer' | 'admin';
  created_at: string;
}

function inferProductCategory(name: string, slug: string): string {
  const s = `${name} ${slug}`.toLowerCase();
  if (s.includes('jogger') || s.includes('short') || s.includes('legging') || s.includes('pant')) return 'bottoms';
  if (s.includes('cut-sleeve') || s.includes('cut sleeve') || s.includes('tank') || s.includes('sleeveless')) return 'cut-sleeves';
  return 'tops';
}

interface MockProduct {
  id: string;
  name: string;
  slug: string;
  category?: string;
  description: string;
  price: number;
  mrp?: number;
  discount_percent?: number;
  badge?: string;
  size_guide_url?: string;
  is_in_stock: boolean;
  pre_order_available: boolean;
  pre_order_date?: string;
  created_at: string;
  images: string[];
  variants: {
    id: string;
    size: string;
    color: string;
    stock: number;
    sku: string;
  }[];
}

interface MockAddress {
  id: string;
  user_id: string;
  type: 'shipping' | 'billing';
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string;
  created_at: string;
}

interface MockOrder {
  id: string;
  user_id: string;
  order_number: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  coupon_code?: string;
  shipping_address_id: string;
  tracking_number?: string;
  courier_name?: string;
  tracking_status?: string;
  created_at: string;
  items: {
    id: string;
    product_id: string;
    product_name: string;
    image_url: string;
    size: string;
    color: string;
    quantity: number;
    unit_price: number;
  }[];
  payment?: {
    method: string;
    status: string;
    transaction_id: string;
  };
}

interface MockCoupon {
  id: string;
  code: string;
  discount_percent: number;
  is_active: boolean;
  valid_until?: string;
}

interface MockWishlist {
  id: string;
  user_id: string;
  product_id: string;
}

interface MockReview {
  id: string;
  user_id: string;
  user_name: string;
  product_id: string;
  rating: number;
  comment: string;
  created_at: string;
}

class MockDatabase {
  private getStorageItem<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    const data = localStorage.getItem(`vortx_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  }

  private setStorageItem<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`vortx_${key}`, JSON.stringify(value));
  }

  // --- Products DB ---
  getProducts(): MockProduct[] {
    const defaultProducts: MockProduct[] = [
      {
        id: 'p1',
        name: "VORTX Oversized Tee",
        slug: "vortx-oversized-tee",
        description: "Heavyweight dropped-shoulder oversized tee engineered for training and off-duty wear. Available in Crimson with our signature back graphic and Jet Black with the neon VORTX chest mark.",
        price: 1499,
        mrp: 1999,
        discount_percent: 25,
        badge: "NEW DROP",
        is_in_stock: true,
        pre_order_available: false,
        created_at: new Date().toISOString(),
        images: [
          "/images/products/oversized-tee-crimson-1.jpg",
          "/images/products/oversized-tee-crimson-2.jpg",
          "/images/products/oversized-tee-crimson-3.jpg",
          "/images/products/oversized-tee-crimson-4.jpg",
          "/images/products/oversized-tee-crimson-5.jpg",
          "/images/products/oversized-tee-black-1.jpg",
          "/images/products/oversized-tee-black-2.jpg",
          "/images/products/oversized-tee-black-3.jpg",
          "/images/products/oversized-tee-black-4.jpg"
        ],
        variants: [
          { id: 'v1_s_c', size: 'S', color: 'Crimson', stock: 20, sku: 'VX-OST-S-CRM' },
          { id: 'v1_m_c', size: 'M', color: 'Crimson', stock: 20, sku: 'VX-OST-M-CRM' },
          { id: 'v1_l_c', size: 'L', color: 'Crimson', stock: 20, sku: 'VX-OST-L-CRM' },
          { id: 'v1_xl_c', size: 'XL', color: 'Crimson', stock: 20, sku: 'VX-OST-XL-CRM' },
          { id: 'v1_2xl_c', size: '2XL', color: 'Crimson', stock: 20, sku: 'VX-OST-2XL-CRM' },
          { id: 'v1_s_b', size: 'S', color: 'Jet Black', stock: 20, sku: 'VX-OST-S-BLK' },
          { id: 'v1_m_b', size: 'M', color: 'Jet Black', stock: 20, sku: 'VX-OST-M-BLK' },
          { id: 'v1_l_b', size: 'L', color: 'Jet Black', stock: 20, sku: 'VX-OST-L-BLK' },
          { id: 'v1_xl_b', size: 'XL', color: 'Jet Black', stock: 20, sku: 'VX-OST-XL-BLK' },
          { id: 'v1_2xl_b', size: '2XL', color: 'Jet Black', stock: 20, sku: 'VX-OST-2XL-BLK' }
        ]
      },
      {
        id: 'p2',
        name: "VORTX Relaxed Joggers",
        slug: "vortx-relaxed-joggers",
        description: "Relaxed straight-leg training joggers with minimal VORTX thigh branding. Soft heavyweight fleece built for heavy sessions and recovery days alike.",
        price: 2199,
        mrp: 2799,
        discount_percent: 21,
        badge: "BESTSELLER",
        is_in_stock: true,
        pre_order_available: false,
        created_at: new Date().toISOString(),
        images: [
          "/images/products/joggers-black-1.jpg",
          "/images/products/joggers-black-2.jpg",
          "/images/products/joggers-black-3.jpg",
          "/images/products/joggers-sand-1.jpg",
          "/images/products/joggers-sand-2.jpg",
          "/images/products/joggers-sand-3.jpg"
        ],
        variants: [
          { id: 'v2_s_b', size: 'S', color: 'Jet Black', stock: 20, sku: 'VX-JOG-S-BLK' },
          { id: 'v2_m_b', size: 'M', color: 'Jet Black', stock: 20, sku: 'VX-JOG-M-BLK' },
          { id: 'v2_l_b', size: 'L', color: 'Jet Black', stock: 20, sku: 'VX-JOG-L-BLK' },
          { id: 'v2_xl_b', size: 'XL', color: 'Jet Black', stock: 20, sku: 'VX-JOG-XL-BLK' },
          { id: 'v2_2xl_b', size: '2XL', color: 'Jet Black', stock: 20, sku: 'VX-JOG-2XL-BLK' },
          { id: 'v2_s_s', size: 'S', color: 'Sand', stock: 20, sku: 'VX-JOG-S-SND' },
          { id: 'v2_m_s', size: 'M', color: 'Sand', stock: 20, sku: 'VX-JOG-M-SND' },
          { id: 'v2_l_s', size: 'L', color: 'Sand', stock: 20, sku: 'VX-JOG-L-SND' },
          { id: 'v2_xl_s', size: 'XL', color: 'Sand', stock: 20, sku: 'VX-JOG-XL-SND' },
          { id: 'v2_2xl_s', size: '2XL', color: 'Sand', stock: 20, sku: 'VX-JOG-2XL-SND' }
        ]
      },
      {
        id: 'p3',
        name: "VORTX Cut-Sleeve Tank",
        slug: "vortx-cut-sleeve-tank",
        description: "Athletic-fit cut-sleeve tank crafted for unrestricted shoulder mobility and breathable comfort during high-intensity training. Finished with subtle red Vortx chest script.",
        price: 1199,
        mrp: 1599,
        discount_percent: 25,
        badge: "NEW DROP",
        is_in_stock: true,
        pre_order_available: false,
        created_at: new Date().toISOString(),
        images: [
          "/images/products/cut-sleeves-black-1.jpg",
          "/images/products/cut-sleeves-black-2.jpg",
          "/images/products/cut-sleeves-black-3.jpg",
          "/images/products/cut-sleeves-black-4.jpg",
          "/images/products/cut-sleeves-black-5.jpg"
        ],
        variants: [
          { id: 'v3_s_b', size: 'S', color: 'Jet Black', stock: 20, sku: 'VX-CSL-S-BLK' },
          { id: 'v3_m_b', size: 'M', color: 'Jet Black', stock: 20, sku: 'VX-CSL-M-BLK' },
          { id: 'v3_l_b', size: 'L', color: 'Jet Black', stock: 20, sku: 'VX-CSL-L-BLK' },
          { id: 'v3_xl_b', size: 'XL', color: 'Jet Black', stock: 20, sku: 'VX-CSL-XL-BLK' },
          { id: 'v3_2xl_b', size: '2XL', color: 'Jet Black', stock: 20, sku: 'VX-CSL-2XL-BLK' }
        ]
      },
      {
        id: 'p4',
        name: "VORTX 2-in-1 Shorts",
        slug: "vortx-2-in-1-shorts",
        description: "Lightweight four-way stretch outer shorts with a supportive built-in compression liner, side mobility slits, and zip pockets for distraction-free sessions.",
        price: 1699,
        mrp: 2199,
        discount_percent: 23,
        badge: "NEW DROP",
        is_in_stock: true,
        pre_order_available: false,
        created_at: new Date().toISOString(),
        images: [
          "/products/stealth-2-in-1-shorts.png"
        ],
        variants: [
          { id: 'v4_s_b', size: 'S', color: 'Jet Black', stock: 20, sku: 'VX-2N1-S-BLK' },
          { id: 'v4_m_b', size: 'M', color: 'Jet Black', stock: 20, sku: 'VX-2N1-M-BLK' },
          { id: 'v4_l_b', size: 'L', color: 'Jet Black', stock: 20, sku: 'VX-2N1-L-BLK' },
          { id: 'v4_xl_b', size: 'XL', color: 'Jet Black', stock: 20, sku: 'VX-2N1-XL-BLK' },
          { id: 'v4_2xl_b', size: '2XL', color: 'Jet Black', stock: 20, sku: 'VX-2N1-2XL-BLK' }
        ]
      }
    ];
    const CATALOG_VERSION = '2026-launch-v1';
    const currentVersion = this.getStorageItem<string | null>('catalog_version', null);
    if (currentVersion !== CATALOG_VERSION) {
      this.setStorageItem('products', defaultProducts);
      this.setStorageItem('catalog_version', CATALOG_VERSION);
      return defaultProducts;
    }

    const savedProducts = this.getStorageItem<MockProduct[] | null>('products', null);
    if (!savedProducts) return defaultProducts;
    return savedProducts;
  }

  saveProducts(products: MockProduct[]): void {
    this.setStorageItem('products', products);
  }

  // --- Users & Profiles DB ---
  getCurrentUser(): MockProfile | null {
    return this.getStorageItem<MockProfile | null>('current_user', null);
  }

  setCurrentUser(profile: MockProfile | null): void {
    this.setStorageItem('current_user', profile);
  }

  getProfiles(): MockProfile[] {
    const defaultProfiles: MockProfile[] = [
      {
        id: 'admin-usr',
        email: 'admin@vortx.fit',
        full_name: 'VORTX Admin',
        phone: '+919999999999',
        role: 'admin',
        created_at: new Date().toISOString()
      }
    ];
    return this.getStorageItem<MockProfile[]>('profiles', defaultProfiles);
  }

  saveProfiles(profiles: MockProfile[]): void {
    this.setStorageItem('profiles', profiles);
  }

  // --- Addresses ---
  getAddresses(): MockAddress[] {
    return this.getStorageItem<MockAddress[]>('addresses', []);
  }

  saveAddresses(addresses: MockAddress[]): void {
    this.setStorageItem('addresses', addresses);
  }

  // --- Orders ---
  getOrders(): MockOrder[] {
    const defaultOrders: MockOrder[] = [];
    return this.getStorageItem<MockOrder[]>('orders', defaultOrders);
  }

  saveOrders(orders: MockOrder[]): void {
    this.setStorageItem('orders', orders);
  }

  // --- Coupons ---
  getCoupons(): MockCoupon[] {
    const defaultCoupons: MockCoupon[] = [
      { id: 'c1', code: 'WELCOME10', discount_percent: 10, is_active: true }
    ];
    return this.getStorageItem<MockCoupon[]>('coupons', defaultCoupons);
  }

  saveCoupons(coupons: MockCoupon[]): void {
    this.setStorageItem('coupons', coupons);
  }

  // --- Wishlists ---
  getWishlists(): MockWishlist[] {
    return this.getStorageItem<MockWishlist[]>('wishlists', []);
  }

  saveWishlists(wishlists: MockWishlist[]): void {
    this.setStorageItem('wishlists', wishlists);
  }

  // --- Reviews ---
  getReviews(): MockReview[] {
    const defaultReviews: MockReview[] = [
      {
        id: 'r1',
        user_id: 'u1',
        user_name: 'Arjun S.',
        product_id: 'p1',
        rating: 5,
        comment: 'Absolutely elite quality. Wore it to a 5k and then straight to the gym. Zero discomfort.',
        created_at: new Date().toISOString()
      },
      {
        id: 'r2',
        user_id: 'u2',
        user_name: 'Shreya T.',
        product_id: 'p4',
        rating: 5,
        comment: 'These are literally perfect. The waistband does not roll and they are squat proof!',
        created_at: new Date().toISOString()
      }
    ];
    return this.getStorageItem<MockReview[]>('reviews', defaultReviews);
  }

  saveReviews(reviews: MockReview[]): void {
    this.setStorageItem('reviews', reviews);
  }
}

export const mockDb = new MockDatabase();

// ==========================================
// LIVE SUPABASE DATABASE INTEGRATION (REAL DB)
// ==========================================

// ---- AUTH FUNCTIONS ----

export async function supabaseSignUp(
  email: string,
  password: string,
  fullName: string,
  phone: string
): Promise<{ user: any; error: any }> {
  if (!isSupabaseConfigured) {
    // Mock fallback
    const profiles = mockDb.getProfiles();
    if (profiles.some(p => p.email === email)) {
      return { user: null, error: { message: 'An account with this email already exists.' } };
    }
    const newProfile: MockProfile = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      email,
      full_name: fullName,
      phone,
      role: email === 'admin@vortx.fit' ? 'admin' : 'customer',
      created_at: new Date().toISOString()
    };
    profiles.push(newProfile);
    mockDb.saveProfiles(profiles);
    mockDb.setCurrentUser(newProfile);
    return { user: newProfile, error: null };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone
      }
    }
  });

  if (error) return { user: null, error };

  // Update the profile with phone (trigger creates profile, but phone comes from metadata)
  if (data.user) {
    await supabase
      .from('profiles')
      .update({ phone, full_name: fullName })
      .eq('id', data.user.id);
  }

  return { user: data.user, error: null };
}

export async function supabaseLogin(
  email: string,
  password: string
): Promise<{ user: any; error: any }> {
  if (!isSupabaseConfigured) {
    // Mock fallback — the seeded admin@vortx.fit profile already exists in
    // mockDb.getProfiles(), so no other email should be auto-provisioned as admin.
    const profiles = mockDb.getProfiles();
    const found = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());

    if (!found) {
      return { user: null, error: { message: 'Invalid email credentials.' } };
    }

    mockDb.setCurrentUser(found);
    return { user: found, error: null };
  }

  // Real Supabase login only — no fallback that grants access on failure.
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (!error && data?.user) {
    return { user: data.user, error: null };
  }

  return { user: null, error };
}

export async function supabaseLogout(): Promise<void> {
  mockDb.setCurrentUser(null);
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
}

export async function supabaseGetSession(): Promise<{ user: any; session: any } | null> {
  const localUser = mockDb.getCurrentUser();
  if (localUser) {
    return { user: localUser, session: { user: localUser } };
  }

  if (!isSupabaseConfigured) {
    return null;
  }

  const { data: { session } } = await supabase.auth.getSession();
  return session ? { user: session.user, session } : null;
}

export function supabaseOnAuthStateChange(callback: (event: string, session: any) => void) {
  if (!isSupabaseConfigured) {
    // No-op for mock — session is managed synchronously
    return { data: { subscription: { unsubscribe: () => {} } } };
  }

  return supabase.auth.onAuthStateChange(callback);
}

// ---- PROFILE FUNCTIONS ----

export async function fetchProfile(userId: string): Promise<any | null> {
  if (!isSupabaseConfigured) {
    const profiles = mockDb.getProfiles();
    return profiles.find(p => p.id === userId) || null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('fetchProfile error:', error);
    return null;
  }
  return data;
}

export async function fetchAllProfiles(): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getProfiles();
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchAllProfiles error:', error);
    return [];
  }
  return data || [];
}

// ---- ADDRESS FUNCTIONS ----

export async function fetchAddresses(userId: string): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getAddresses().filter(a => a.user_id === userId);
  }

  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchAddresses error:', error);
    return [];
  }
  return data || [];
}

export async function fetchAllAddresses(): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getAddresses();
  }

  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchAllAddresses error:', error);
    return [];
  }
  return data || [];
}

export async function createAddress(userId: string, addressData: {
  type: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string;
}): Promise<any> {
  if (!isSupabaseConfigured) {
    const addresses = mockDb.getAddresses();
    const newAddr = {
      id: 'addr_' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      ...addressData,
      created_at: new Date().toISOString()
    };
    addresses.push(newAddr as any);
    mockDb.saveAddresses(addresses);
    return newAddr;
  }

  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: userId,
      ...addressData
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAddressById(addressId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const addresses = mockDb.getAddresses().filter(a => a.id !== addressId);
    mockDb.saveAddresses(addresses);
    return;
  }

  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId);

  if (error) throw error;
}

// ---- ORDER FUNCTIONS ----

export async function fetchOrders(userId: string): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getOrders().filter(o => o.user_id === userId);
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(*),
      payments(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchOrders error:', error);
    return [];
  }
  return data || [];
}

export async function fetchAllOrders(): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getOrders();
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(*),
      payments(*)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchAllOrders error:', error);
    return [];
  }
  return data || [];
}

/**
 * Places an order with price, stock, and coupon all re-derived server-side —
 * never trusts a client-supplied total. Live mode calls the `place_order`
 * Postgres RPC (see supabase/migrations/0002_place_order_rpc.sql), which runs
 * as the authenticated caller and does the same validation/locking inside
 * Postgres. Mock mode mirrors that logic against the local mockDb so demo
 * behavior doesn't silently diverge from the real security boundary.
 *
 * Payment status is always written as 'pending', including for Razorpay —
 * this function has no trustworthy way to know a payment actually succeeded
 * (see the migration file for why), so it never accepts one from the caller.
 */
export async function placeOrderSecure(
  userId: string,
  shippingAddressId: string,
  couponCode: string | undefined,
  paymentMethod: 'razorpay' | 'cod' | 'upi' | 'card' | 'netbanking',
  items: { productVariantId: string; quantity: number }[]
): Promise<any> {
  if (!isSupabaseConfigured) {
    const address = mockDb.getAddresses().find(a => a.id === shippingAddressId && a.user_id === userId);
    if (!address) throw new Error('Invalid shipping address');

    const products = mockDb.getProducts();
    let subtotal = 0;
    const resolvedItems: { variantId: string; productName: string; imageUrl: string; size: string; color: string; quantity: number; unitPrice: number }[] = [];

    for (const item of items) {
      if (item.quantity <= 0) throw new Error('Invalid quantity');
      const product = products.find(p => p.variants.some(v => v.id === item.productVariantId));
      const variant = product?.variants.find(v => v.id === item.productVariantId);
      if (!product || !variant) throw new Error('Product variant not found');
      if (!product.is_in_stock && !product.pre_order_available) throw new Error(`Product is unavailable: ${product.name}`);
      if (product.is_in_stock) {
        if (variant.stock < item.quantity) throw new Error(`Insufficient stock for ${variant.sku}`);
        variant.stock -= item.quantity;
      }
      subtotal += product.price * item.quantity;
      resolvedItems.push({
        variantId: variant.id,
        productName: product.name,
        imageUrl: product.images?.[0] || '',
        size: variant.size,
        color: variant.color,
        quantity: item.quantity,
        unitPrice: product.price,
      });
    }
    mockDb.saveProducts(products);

    let discountPercent = 0;
    if (couponCode && couponCode.trim()) {
      const coupon = mockDb.getCoupons().find(c => c.code.toUpperCase() === couponCode.toUpperCase() && c.is_active);
      if (!coupon) throw new Error('Invalid or expired coupon');
      discountPercent = coupon.discount_percent;
    }
    const discount = Math.round(subtotal * discountPercent / 100);
    const shipping = (subtotal - discount) > 3000 ? 0 : 250;
    const total = subtotal - discount + shipping;

    const orders = mockDb.getOrders();
    const newOrder = {
      id: 'ord_' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      order_number: 'VX-' + Math.floor(Math.random() * 900000 + 100000),
      status: 'pending' as const,
      total_amount: total,
      coupon_code: couponCode || undefined,
      shipping_address_id: shippingAddressId,
      tracking_number: '',
      courier_name: '',
      tracking_status: 'Order Placed',
      created_at: new Date().toISOString(),
      items: resolvedItems.map(i => ({
        id: 'oi_' + Math.random(),
        product_id: i.variantId,
        product_name: i.productName,
        image_url: i.imageUrl,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
        unit_price: i.unitPrice
      })),
      payment: {
        method: paymentMethod,
        status: 'pending',
        transaction_id: ''
      }
    };
    orders.push(newOrder as any);
    mockDb.saveOrders(orders);
    return newOrder;
  }

  const { data: order, error } = await supabase.rpc('place_order', {
    p_shipping_address_id: shippingAddressId,
    p_coupon_code: couponCode || null,
    p_payment_method: paymentMethod,
    p_items: items.map(i => ({ product_variant_id: i.productVariantId, quantity: i.quantity })),
  });

  if (error) throw error;
  return order;
}

export async function updateOrderStatusInDb(
  orderId: string,
  status: string,
  courierName?: string,
  trackingNumber?: string
): Promise<void> {
  if (!isSupabaseConfigured) {
    const orders = mockDb.getOrders();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return;
    orders[idx].status = status as any;
    if (courierName) orders[idx].courier_name = courierName;
    if (trackingNumber) orders[idx].tracking_number = trackingNumber;
    if (status === 'shipped') orders[idx].tracking_status = 'In Transit';
    else if (status === 'delivered') orders[idx].tracking_status = 'Delivered';
    mockDb.saveOrders(orders);
    return;
  }

  const updateData: any = { status };
  if (courierName) updateData.courier_name = courierName;
  if (trackingNumber) updateData.tracking_number = trackingNumber;
  if (status === 'shipped') updateData.tracking_status = 'In Transit';
  else if (status === 'delivered') updateData.tracking_status = 'Delivered';

  const { error } = await supabase
    .from('orders')
    .update(updateData)
    .eq('id', orderId);

  if (error) throw error;
}

// ---- COUPON FUNCTIONS ----

export async function fetchCoupons(): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getCoupons().filter(c => c.is_active);
  }

  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('is_active', true);

  if (error) {
    console.error('fetchCoupons error:', error);
    return [];
  }
  return data || [];
}

export async function fetchAllCouponsAdmin(): Promise<any[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getCoupons();
  }

  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchAllCouponsAdmin error:', error);
    return [];
  }
  return data || [];
}

export async function createSupabaseCoupon(code: string, discountPercent: number, validUntil?: string): Promise<any> {
  const cleanCode = code.toUpperCase().trim();
  if (!isSupabaseConfigured) {
    const list = mockDb.getCoupons();
    const newCoupon = {
      id: 'c_' + Math.random().toString(36).substring(2, 9),
      code: cleanCode,
      discount_percent: discountPercent,
      is_active: true,
      valid_until: validUntil || undefined
    };
    list.push(newCoupon);
    mockDb.saveCoupons(list);
    return newCoupon;
  }

  const { data, error } = await supabase
    .from('coupons')
    .insert({
      code: cleanCode,
      discount_percent: discountPercent,
      is_active: true,
      valid_until: validUntil || null
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteSupabaseCoupon(couponId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const list = mockDb.getCoupons().filter(c => c.id !== couponId);
    mockDb.saveCoupons(list);
    return;
  }

  const { error } = await supabase
    .from('coupons')
    .delete()
    .eq('id', couponId);

  if (error) throw error;
}

export async function toggleSupabaseCouponStatus(couponId: string, currentStatus: boolean): Promise<boolean> {
  const newStatus = !currentStatus;
  if (!isSupabaseConfigured) {
    const list = mockDb.getCoupons().map(c => c.id === couponId ? { ...c, is_active: newStatus } : c);
    mockDb.saveCoupons(list);
    return newStatus;
  }

  const { error } = await supabase
    .from('coupons')
    .update({ is_active: newStatus })
    .eq('id', couponId);

  if (error) throw error;
  return newStatus;
}

export async function validateCoupon(code: string): Promise<{ valid: boolean; discount_percent: number }> {
  if (!isSupabaseConfigured) {
    const coupons = mockDb.getCoupons();
    const found = coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.is_active);
    return found
      ? { valid: true, discount_percent: found.discount_percent }
      : { valid: false, discount_percent: 0 };
  }

  // Coupons are not publicly listable; the validate_coupon RPC returns only the percent.
  const { data, error } = await supabase.rpc('validate_coupon', { p_code: code });
  if (error || typeof data !== 'number') {
    return { valid: false, discount_percent: 0 };
  }
  return { valid: true, discount_percent: data };
}

// ---- WISHLIST FUNCTIONS ----

export async function fetchWishlist(userId: string): Promise<string[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getWishlists()
      .filter(w => w.user_id === userId)
      .map(w => w.product_id);
  }

  const { data, error } = await supabase
    .from('wishlists')
    .select('product_id')
    .eq('user_id', userId);

  if (error) {
    console.error('fetchWishlist error:', error);
    return [];
  }
  return (data || []).map((w: any) => w.product_id);
}

export async function addToWishlist(userId: string, productId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const list = mockDb.getWishlists();
    list.push({ id: 'w_' + Math.random(), user_id: userId, product_id: productId });
    mockDb.saveWishlists(list);
    return;
  }

  const { error } = await supabase
    .from('wishlists')
    .insert({ user_id: userId, product_id: productId });

  // Ignore duplicate errors (UNIQUE constraint)
  if (error && !error.message?.includes('duplicate')) {
    throw error;
  }
}

export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const list = mockDb.getWishlists().filter(w => !(w.user_id === userId && w.product_id === productId));
    mockDb.saveWishlists(list);
    return;
  }

  const { error } = await supabase
    .from('wishlists')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);

  if (error) throw error;
}

// ---- REVIEW FUNCTIONS ----

export async function fetchReviews(productId?: string): Promise<any[]> {
  if (!isSupabaseConfigured) {
    const reviews = mockDb.getReviews();
    return productId ? reviews.filter(r => r.product_id === productId) : reviews;
  }

  let query = supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (productId) {
    query = query.eq('product_id', productId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('fetchReviews error:', error);
    return [];
  }

  return (data || []).map((r: any) => ({
    id: r.id,
    user_id: r.user_id,
    user_name: r.user_name || 'Verified Athlete',
    product_id: r.product_id,
    rating: r.rating,
    comment: r.comment,
    created_at: r.created_at
  }));
}

export async function createReview(
  userId: string,
  productId: string,
  rating: number,
  comment: string
): Promise<any> {
  if (!isSupabaseConfigured) {
    const reviews = mockDb.getReviews();
    const profiles = mockDb.getProfiles();
    const userProfile = profiles.find(p => p.id === userId);
    const newReview = {
      id: 'rev_' + Math.random(),
      user_id: userId,
      user_name: userProfile?.full_name || 'Anonymous',
      product_id: productId,
      rating,
      comment,
      created_at: new Date().toISOString()
    };
    reviews.push(newReview);
    mockDb.saveReviews(reviews);
    return newReview;
  }

  const { data, error } = await supabase
    .from('reviews')
    .insert({
      user_id: userId,
      product_id: productId,
      rating,
      comment
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ---- PRODUCT FUNCTIONS (EXISTING - PRESERVED) ----

export async function fetchSupabaseProducts(): Promise<MockProduct[]> {
  if (!isSupabaseConfigured) {
    return mockDb.getProducts().map((p) => ({
      ...p,
      category: p.category || inferProductCategory(p.name, p.slug),
    }));
  }

  try {
    const { data: products, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images(image_url, display_order),
        product_variants(id, size, color, stock, sku)
      `)
      .order('created_at', { ascending: false });

    if (error || !products) {
      console.error('Fetch Supabase error:', error);
      return [];
    }

    return products.map((p: any) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category || inferProductCategory(p.name || '', p.slug || ''),
      description: p.description || '',
      price: Number(p.price),
      mrp: Number(p.mrp || p.price),
      discount_percent: p.discount_percent || 0,
      badge: p.badge || '',
      is_in_stock: p.is_in_stock,
      pre_order_available: p.pre_order_available,
      pre_order_date: p.pre_order_date,
      created_at: p.created_at,
      images: (p.product_images || [])
        .sort((a: any, b: any) => a.display_order - b.display_order)
        .map((img: any) => img.image_url),
      variants: (p.product_variants || []).map((v: any) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        stock: v.stock,
        sku: v.sku
      }))
    }));
  } catch (err) {
    console.error('Fetch Supabase error:', err);
    return [];
  }
}

export async function createSupabaseProduct(productData: {
  name: string;
  slug: string;
  description: string;
  price: number;
  mrp: number;
  discount_percent: number;
  badge: string;
  category?: string;
  gender?: string;
  is_in_stock: boolean;
  pre_order_available: boolean;
  pre_order_date?: string | null;
  images: string[];
  variants: { size: string; color: string; stock: number; sku: string }[];
}): Promise<any> {
  if (!isSupabaseConfigured) {
    const currentProds = mockDb.getProducts();
    const newProd: MockProduct = {
      id: 'p_' + Math.random().toString(36).substring(2, 9),
      ...productData,
      pre_order_date: productData.pre_order_date || undefined,
      created_at: new Date().toISOString(),
      variants: productData.variants.map((v, i) => ({
        id: `v_${i}`,
        ...v
      }))
    };
    mockDb.saveProducts([...currentProds, newProd]);
    return newProd;
  }

  // 1. Insert into products table
  const { data: product, error: pError } = await supabase
    .from('products')
    .insert({
      name: productData.name,
      slug: productData.slug,
      description: productData.description,
      price: productData.price,
      mrp: productData.mrp,
      discount_percent: productData.discount_percent,
      badge: productData.badge,
      is_in_stock: productData.is_in_stock,
      pre_order_available: productData.pre_order_available,
      pre_order_date: productData.pre_order_date || null
    })
    .select()
    .single();

  if (pError) {
    if ((pError as { code?: string }).code === '23505') {
      throw new Error('A product with this name already exists. Please use a different name.');
    }
    throw pError;
  }

  // If variants/images fail, remove the half-created product instead of leaving an empty one behind.
  const rollback = async () => { await supabase.from('products').delete().eq('id', product.id); };

  // 2. Insert variants
  if (productData.variants && productData.variants.length > 0) {
    const variantRows = productData.variants.map((v) => ({
      product_id: product.id,
      size: v.size,
      color: v.color,
      stock: v.stock,
      sku: v.sku
    }));
    const { error: vError } = await supabase.from('product_variants').insert(variantRows);
    if (vError) { await rollback(); throw vError; }
  }

  // 3. Insert images
  if (productData.images && productData.images.length > 0) {
    const imageRows = productData.images.map((imgUrl, idx) => ({
      product_id: product.id,
      image_url: imgUrl,
      display_order: idx
    }));
    const { error: imgError } = await supabase.from('product_images').insert(imageRows);
    if (imgError) { await rollback(); throw imgError; }
  }

  return product;
}

/** Edit price, MRP, description and per-variant stock of an existing product. */
export async function updateSupabaseProduct(
  productId: string,
  patch: {
    description: string;
    price: number;
    mrp: number;
    variants: { id: string; stock: number }[];
  }
): Promise<void> {
  if (patch.price <= 0 || patch.mrp <= 0 || patch.price > patch.mrp) {
    throw new Error('Price must be greater than 0 and not higher than MRP.');
  }
  if (patch.variants.some(v => !Number.isInteger(v.stock) || v.stock < 0)) {
    throw new Error('Stock must be a whole number, 0 or more.');
  }
  const discount = Math.round(((patch.mrp - patch.price) / patch.mrp) * 100);

  if (!isSupabaseConfigured) {
    const next = mockDb.getProducts().map(p =>
      p.id !== productId
        ? p
        : {
            ...p,
            description: patch.description,
            price: patch.price,
            mrp: patch.mrp,
            discount_percent: discount,
            variants: p.variants.map(v => {
              const upd = patch.variants.find(u => u.id === v.id);
              return upd ? { ...v, stock: upd.stock } : v;
            }),
          }
    );
    mockDb.saveProducts(next);
    return;
  }

  const { error } = await supabase
    .from('products')
    .update({ description: patch.description, price: patch.price, mrp: patch.mrp, discount_percent: discount })
    .eq('id', productId);
  if (error) throw error;

  for (const v of patch.variants) {
    const { error: vErr } = await supabase.from('product_variants').update({ stock: v.stock }).eq('id', v.id);
    if (vErr) throw vErr;
  }
}

export async function deleteSupabaseProduct(productId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const next = mockDb.getProducts().filter(p => p.id !== productId);
    mockDb.saveProducts(next);
    return;
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  if (error) throw error;
}

export async function toggleSupabaseProductVisibility(productId: string, currentStatus: boolean): Promise<boolean> {
  const newStatus = !currentStatus;
  if (!isSupabaseConfigured) {
    const prods = mockDb.getProducts();
    const updated = prods.map(p => p.id === productId ? { ...p, is_in_stock: newStatus } : p);
    mockDb.saveProducts(updated);
    return newStatus;
  }

  const { error } = await supabase
    .from('products')
    .update({ is_in_stock: newStatus })
    .eq('id', productId);

  if (error) throw error;
  return newStatus;
}
