import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { cartItems, carts, categories, Category, InsertCategory, InsertPaymentRequest, InsertProduct, paymentRequests, PaymentRequest, Product, products, InsertUser, users, subcategories, Subcategory, InsertSubcategory, instructions, Instruction, InsertInstruction, orders, Order, InsertOrder, orderItems } from "../drizzle/schema";
import { ENV } from './_core/env';
import { randomBytes } from "crypto";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// Kategori İşlemleri
// ============================================

export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return result[0];
}

export async function createCategory(category: InsertCategory): Promise<Category> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(categories).values(category);
  const inserted = await db.select().from(categories).where(eq(categories.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function updateCategory(id: number, data: Partial<InsertCategory>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(categories).where(eq(categories.id, id));
}

// ============================================
// Alt Kategori İşlemleri
// ============================================

export async function getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subcategories).where(eq(subcategories.categoryId, categoryId)).orderBy(desc(subcategories.createdAt));
}

export async function getActiveSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subcategories).where(and(eq(subcategories.categoryId, categoryId), eq(subcategories.isActive, "true"))).orderBy(desc(subcategories.createdAt));
}

export async function createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(subcategories).values(subcategory);
  const inserted = await db.select().from(subcategories).where(eq(subcategories.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function updateSubcategory(id: number, data: Partial<InsertSubcategory>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(subcategories).set(data).where(eq(subcategories.id, id));
}

export async function deleteSubcategory(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(subcategories).where(eq(subcategories.id, id));
}

export async function toggleSubcategoryActive(id: number, isActive: boolean): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(subcategories).set({ isActive: isActive ? "true" : "false" }).where(eq(subcategories.id, id));
}

// ============================================
// Ürün İşlemleri
// ============================================

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductsByCategory(categoryId: number): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(eq(products.categoryId, categoryId)).orderBy(desc(products.createdAt));
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result[0];
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function createProduct(product: InsertProduct): Promise<Product> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(product);
  const inserted = await db.select().from(products).where(eq(products.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function updateProduct(id: number, data: Partial<InsertProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(products).where(eq(products.id, id));
}

// ============================================
// Sepet İşlemleri
// ============================================

export async function getOrCreateCart(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);
  if (existing[0]) return existing[0];
  
  const result = await db.insert(carts).values({ userId });
  const inserted = await db.select().from(carts).where(eq(carts.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getCartItems(cartId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const items = await db
    .select({
      id: cartItems.id,
      cartId: cartItems.cartId,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      product: products,
    })
    .from(cartItems)
    .leftJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId));
  
  return items;
}

export async function addToCart(cartId: number, productId: number, quantity: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))
    .limit(1);
  
  if (existing[0]) {
    await db
      .update(cartItems)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values({ cartId, productId, quantity });
  }
}

export async function updateCartItemQuantity(cartItemId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  if (quantity <= 0) {
    await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
  } else {
    await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, cartItemId));
  }
}

export async function removeFromCart(cartItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}

export async function clearCart(cartId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
}

// ============================================
// Ödeme Talepleri
// ============================================

export async function createPaymentRequest(data: InsertPaymentRequest): Promise<PaymentRequest> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(paymentRequests).values(data);
  const inserted = await db.select().from(paymentRequests).where(eq(paymentRequests.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getAllPaymentRequests(): Promise<PaymentRequest[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(paymentRequests).orderBy(desc(paymentRequests.createdAt));
}

export async function getUserPaymentRequests(userId: number): Promise<PaymentRequest[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(paymentRequests).where(eq(paymentRequests.userId, userId)).orderBy(desc(paymentRequests.createdAt));
}

export async function approvePaymentRequest(id: number, amount: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const request = await db.select().from(paymentRequests).where(eq(paymentRequests.id, id)).limit(1);
  if (!request[0]) throw new Error("Payment request not found");
  
  await db.update(paymentRequests).set({ 
    status: "approved", 
    approvedAt: new Date() 
  }).where(eq(paymentRequests.id, id));
  
  const user = await db.select().from(users).where(eq(users.id, request[0].userId)).limit(1);
  if (user[0]) {
    const currentBalance = parseFloat(user[0].balance || "0");
    await db.update(users).set({ 
      balance: (currentBalance + amount).toFixed(2) 
    }).where(eq(users.id, request[0].userId));
  }
}

export async function rejectPaymentRequest(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(paymentRequests).set({ status: "rejected" }).where(eq(paymentRequests.id, id));
}

// ============================================
// Kullanıcı Bakiye İşlemleri
// ============================================

export async function getUserBalance(userId: number): Promise<string> {
  const db = await getDb();
  if (!db) return "0.00";
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return user[0]?.balance || "0.00";
}

export async function updateUserBalance(userId: number, amount: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ balance: amount.toFixed(2) }).where(eq(users.id, userId));
}

export async function deductBalance(userId: number, amount: number): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user[0]) return false;
  
  const currentBalance = parseFloat(user[0].balance || "0");
  if (currentBalance < amount) return false;
  
  await db.update(users).set({ 
    balance: (currentBalance - amount).toFixed(2) 
  }).where(eq(users.id, userId));
  
  return true;
}

// Instructions (Talimatlar) fonksiyonları
export async function getInstructions() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(instructions).where(eq(instructions.isActive, "true")).orderBy(instructions.order);
}

export async function getAllInstructions() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(instructions).orderBy(instructions.order);
}

export async function createInstruction(data: InsertInstruction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(instructions).values(data);
  return result;
}

export async function updateInstruction(id: number, data: Partial<InsertInstruction>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(instructions).set(data).where(eq(instructions.id, id));
}

export async function deleteInstruction(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(instructions).where(eq(instructions.id, id));
}

// ============================================
// Kullanıcı Yönetimi İşlemleri
// ============================================
export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function updateUser(id: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set(data).where(eq(users.id, id));
}

export async function banUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ isBanned: true }).where(eq(users.id, id));
}

export async function unbanUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ isBanned: false }).where(eq(users.id, id));
}

export async function deleteUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(users).where(eq(users.id, id));
}


export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(users.createdAt);
}


// ============================================
// Özel Kimlik Doğrulama İşlemleri (Custom Auth)
// ============================================
export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0];
}

export async function createUser(data: {
  email: string;
  name: string;
  passwordHash: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(users).values({
    email: data.email,
    name: data.name,
    passwordHash: data.passwordHash,
    role: "user",
    balance: "0.00",
    isBanned: false,
    loginMethod: "custom",
  });
  
  // Yeni oluşturulan kullanıcıyı getir
  const newUser = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
  return newUser[0];
}


// ============================================
// Email Onay İşlemleri
// ============================================
export async function generateEmailVerificationToken(): Promise<string> {
  // 32 karakter random token oluştur
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export async function setEmailVerificationToken(userId: number, token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Token'ı 24 saat geçerli olacak şekilde ayarla
  const expiryTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
  
  await db.update(users).set({
    emailVerificationToken: token,
    emailVerificationTokenExpiry: expiryTime,
  }).where(eq(users.id, userId));
}

export async function verifyEmailToken(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const user = await db.select().from(users).where(
    eq(users.emailVerificationToken, token)
  ).limit(1);
  
  if (!user[0]) return null;
  
  // Token'ın süresi geçip geçmediğini kontrol et
  if (user[0].emailVerificationTokenExpiry && user[0].emailVerificationTokenExpiry < new Date()) {
    return null; // Token süresi geçmiş
  }
  
  return user[0];
}

export async function markEmailAsVerified(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({
    isEmailVerified: true,
    emailVerificationToken: null,
    emailVerificationTokenExpiry: null,
  }).where(eq(users.id, userId));
}


// Password Reset Token Functions
export async function generatePasswordResetToken() {
  return randomBytes(32).toString("hex");
}

export async function setPasswordResetToken(
  userId: number,
  token: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const expiryTime = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  await db
    .update(users)
    .set({
      passwordResetToken: token,
      passwordResetTokenExpiry: expiryTime,
    })
    .where(eq(users.id, userId));
}

export async function verifyPasswordResetToken(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const user = await db
    .select()
    .from(users)
    .where(eq(users.passwordResetToken, token))
    .limit(1);

  if (!user || user.length === 0) {
    return null;
  }

  const resetUser = user[0];
  if (
    !resetUser.passwordResetTokenExpiry ||
    new Date() > resetUser.passwordResetTokenExpiry
  ) {
    return null;
  }

  return resetUser;
}

export async function resetUserPassword(userId: number, newPasswordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(users)
    .set({
      passwordHash: newPasswordHash,
      passwordResetToken: null,
      passwordResetTokenExpiry: null,
    })
    .where(eq(users.id, userId));
}


// ============================================
// Sipariş İşlemleri
// ============================================
export async function getAllOrders(): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: number): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0];
}

export async function getOrdersByUserId(userId: number): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function createOrder(data: InsertOrder): Promise<Order> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(orders).values(data);
  const newOrder = await db.select().from(orders).where(eq(orders.id, result[0].insertId as number)).limit(1);
  return newOrder[0];
}

export async function updateOrder(id: number, data: Partial<InsertOrder>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(orders).set(data).where(eq(orders.id, id));
}

export async function deleteOrder(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Siparişe ait ürünleri sil
  await db.delete(orderItems).where(eq(orderItems.orderId, id));
  // Siparişi sil
  await db.delete(orders).where(eq(orders.id, id));
}

export async function createOrderItem(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(orderItems).values(data);
}

export async function updateProductStock(productId: number, quantityChange: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const product = await getProductById(productId);
  if (!product) throw new Error("Product not found");
  
  const newStock = Math.max(0, product.stock + quantityChange);
  await db.update(products).set({ stock: newStock }).where(eq(products.id, productId));
}
