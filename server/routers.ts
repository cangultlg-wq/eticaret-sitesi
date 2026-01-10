import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "./_core/emailService";
import { SignJWT } from "jose";
import { sendTelegramNotification, formatOrderNotification } from "./telegram";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        name: z.string().min(2),
        password: z.string().min(6),
      }))
      .mutation(async ({ input }) => {
        const existingUser = await db.getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Email already in use",
          });
        }

        const passwordHash = await bcrypt.hash(input.password, 10);
        const result = await db.createUser({
          email: input.email,
          name: input.name,
          passwordHash,
        });

        // Email onay token'ı oluştur
        const verificationToken = await db.generateEmailVerificationToken();
        const userId = result.id;
        await db.setEmailVerificationToken(userId, verificationToken);

        // Email onay linki gönder
        const emailSent = await sendVerificationEmail(
          input.email,
          input.name,
          verificationToken
        );

        if (!emailSent) {
          console.warn(`Failed to send verification email to ${input.email}`);
        }

        return { success: true };
      }),
    
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
      }))
      .mutation(async ({ ctx, input }) => {
        const user = await db.getUserByEmail(input.email);
        if (!user || !user.passwordHash) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
        if (!isPasswordValid) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        if (user.isBanned) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Account is banned",
          });
        }

        const cookieOptions = getSessionCookieOptions(ctx.req);
        // JWT token oluştur
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret');
        const sessionToken = await new SignJWT({ userId: user.id })
          .setProtectedHeader({ alg: 'HS256' })
          .setExpirationTime('7d')
          .sign(secret);
        ctx.res.cookie(COOKIE_NAME, sessionToken, cookieOptions);

        return {
          success: true,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
        };
      }),
    
    verifyEmail: publicProcedure
      .input(z.object({
        token: z.string(),
      }))
      .mutation(async ({ input }) => {
        const user = await db.verifyEmailToken(input.token);
        if (!user) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or expired verification token",
          });
        }

        await db.markEmailAsVerified(user.id);
        return { success: true };
      }),
    
    forgotPassword: publicProcedure
      .input(z.object({
        email: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserByEmail(input.email);
        if (!user) {
          return { success: true, message: "If email exists, reset link will be sent" };
        }

        const resetToken = await db.generatePasswordResetToken();
        await db.setPasswordResetToken(user.id, resetToken);

        const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;
        if (user.email) {
          await sendVerificationEmail(user.email, "Password Reset", `Click here to reset your password: ${resetUrl}`);
        }

        return { success: true, message: "Password reset link sent to email" };
      }),
    
    resetPassword: publicProcedure
      .input(z.object({
        token: z.string(),
        newPassword: z.string().min(6),
      }))
      .mutation(async ({ input }) => {
        const user = await db.verifyPasswordResetToken(input.token);
        if (!user) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or expired reset token",
          });
        }

        const newPasswordHash = await bcrypt.hash(input.newPassword, 10);
        await db.resetUserPassword(user.id, newPasswordHash);

        return { success: true, message: "Password reset successfully" };
      }),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Kategori API'leri (Public)
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getCategoryBySlug(input.slug);
      }),
  }),

  // Alt Kategori API'leri (Public)
  subcategories: router({
    listByCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSubcategoriesByCategory(input.categoryId);
      }),
    
    listActive: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getActiveSubcategoriesByCategory(input.categoryId);
      }),
  }),

  // Ürün API'leri (Public)
  products: router({
    list: publicProcedure
      .input(z.object({ categoryId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        if (input?.categoryId) {
          return await db.getProductsByCategory(input.categoryId);
        }
        return await db.getAllProducts();
      }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductBySlug(input.slug);
      }),
  }),

  // Sepet API'leri (Protected)
  cart: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const cart = await db.getOrCreateCart(ctx.user.id);
      const items = await db.getCartItems(cart.id);
      return { cart, items };
    }),
    
    add: protectedProcedure
      .input(z.object({ 
        productId: z.number(), 
        quantity: z.number().min(1).default(1) 
      }))
      .mutation(async ({ ctx, input }) => {
        const cart = await db.getOrCreateCart(ctx.user.id);
        await db.addToCart(cart.id, input.productId, input.quantity);
        return { success: true };
      }),
    
    updateQuantity: protectedProcedure
      .input(z.object({ 
        cartItemId: z.number(), 
        quantity: z.number().min(0) 
      }))
      .mutation(async ({ input }) => {
        await db.updateCartItemQuantity(input.cartItemId, input.quantity);
        return { success: true };
      }),
    
    remove: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeFromCart(input.cartItemId);
        return { success: true };
      }),
    
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      const cart = await db.getOrCreateCart(ctx.user.id);
      await db.clearCart(cart.id);
      return { success: true };
    }),
  }),

  // Ödeme Talepleri (Protected)
  payment: router({
    createRequest: protectedProcedure
      .input(z.object({ 
        amount: z.number().min(0.01),
        telegramUsername: z.string().optional()
      }))
      .mutation(async ({ ctx, input }) => {
        const request = await db.createPaymentRequest({
          userId: ctx.user.id,
          amount: input.amount.toFixed(2),
          telegramUsername: input.telegramUsername,
        });
        return request;
      }),
    
    myRequests: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPaymentRequests(ctx.user.id);
    }),
  }),

  // Sipariş API'leri (Protected)
  order: router({
    create: protectedProcedure
      .input(z.object({
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number().min(1),
          price: z.string(),
        })),
        totalAmount: z.string(),
        telegramUsername: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Kullanıcı bakiyesini kontrol et
        const user = await db.getUserById(ctx.user.id);
        if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        
        const userBalance = parseFloat(user.balance || "0");
        const orderTotal = parseFloat(input.totalAmount);
        
        if (userBalance < orderTotal) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Insufficient balance" });
        }
        
        // Stok kontrol et
        for (const item of input.items) {
          const product = await db.getProductById(item.productId);
          if (!product || product.stock < item.quantity) {
            throw new TRPCError({ code: "CONFLICT", message: `Insufficient stock for product ${item.productId}` });
          }
        }
        
        // Sipariş oluştur
        const order = await db.createOrder({
          userId: ctx.user.id,
          totalAmount: input.totalAmount,
          status: "pending",
        });
        
        // Sipariş öğelerini ekle
        for (const item of input.items) {
          await db.createOrderItem({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          });
          
          // Stokı düşür
          await db.updateProductStock(item.productId, -item.quantity);
        }
        
        // Bakiyeyi düşür
        const newBalance = (userBalance - orderTotal).toFixed(2);
        await db.updateUserBalance(ctx.user.id, parseFloat(newBalance));
        
        // Sepeti temizle
        const cart = await db.getOrCreateCart(ctx.user.id);
        await db.clearCart(cart.id);
        
        // Telegram'a bildirim gönder
        const customer = await db.getUserById(ctx.user.id);
        const message = formatOrderNotification({
          id: order.id,
          userId: order.userId,
          totalAmount: order.totalAmount,
          createdAt: order.createdAt,
          customerUsername: customer?.name || undefined,
          customerEmail: customer?.email || undefined,
        });
        await sendTelegramNotification(message);
        
        return order;
      }),
    
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getOrdersByUserId(ctx.user.id);
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.id);
        if (!order || order.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        return order;
      }),
  }),

  // Kullanıcı Profil
  user: router({
    profile: protectedProcedure.query(async ({ ctx }) => {
      const balance = await db.getUserBalance(ctx.user.id);
      return {
        ...ctx.user,
        balance,
      };
    }),
  }),

  // Admin API'leri
  admin: router({
    // Kategori Yönetimi
    categories: router({
      list: adminProcedure.query(async () => {
        return await db.getAllCategories();
      }),
      
      create: adminProcedure
        .input(z.object({
          name: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
        }))
        .mutation(async ({ input }) => {
          return await db.createCategory(input);
        }),
      
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          slug: z.string().min(1).optional(),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, ...data } = input;
          await db.updateCategory(id, data);
          return { success: true };
        }),
      
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteCategory(input.id);
          return { success: true };
        }),
    }),

    // Ürün Yönetimi
    products: router({
      list: adminProcedure.query(async () => {
        return await db.getAllProducts();
      }),
      
      create: adminProcedure
        .input(z.object({
          categoryId: z.number(),
          subcategoryId: z.number().optional(),
          name: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          price: z.number().min(0),
          imageUrl: z.string().optional(),
          stock: z.number().min(0).default(0),
        }))
        .mutation(async ({ input }) => {
          return await db.createProduct({
            ...input,
            price: input.price.toFixed(2),
          });
        }),
      
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          categoryId: z.number().optional(),
          subcategoryId: z.number().optional().nullable(),
          name: z.string().min(1).optional(),
          slug: z.string().min(1).optional(),
          description: z.string().optional(),
          price: z.number().min(0).optional(),
          imageUrl: z.string().optional(),
          stock: z.number().min(0).optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, price, ...rest } = input;
          const data = price !== undefined ? { ...rest, price: price.toFixed(2) } : rest;
          await db.updateProduct(id, data);
          return { success: true };
        }),
      
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteProduct(input.id);
          return { success: true };
        }),
    }),

    // Kullanıcı Yönetimi
    users: router({
      list: adminProcedure.query(async () => {
        return await db.getAllUsers();
      }),
      
      getById: adminProcedure
        .input(z.object({ id: z.number() }))
        .query(async ({ input }) => {
          return await db.getUserById(input.id);
        }),
      
      updateBalance: adminProcedure
        .input(z.object({
          userId: z.number(),
          balance: z.number().min(0),
        }))
        .mutation(async ({ input }) => {
          await db.updateUserBalance(input.userId, input.balance);
          return { success: true };
        }),
      
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          name: z.string().optional(),
          email: z.string().optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, ...data } = input;
          await db.updateUser(id, data);
          return { success: true };
        }),
      
      ban: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.banUser(input.id);
          return { success: true };
        }),
      
      unban: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.unbanUser(input.id);
          return { success: true };
        }),
      
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteUser(input.id);
          return { success: true };
        }),
      
      create: adminProcedure
        .input(z.object({
          name: z.string().min(2),
          email: z.string().email(),
          password: z.string().min(6),
        }))
        .mutation(async ({ input }) => {
          const existingUser = await db.getUserByEmail(input.email);
          if (existingUser) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "Email already in use",
            });
          }

          const passwordHash = await bcrypt.hash(input.password, 10);
          const result = await db.createUser({
            email: input.email,
            name: input.name,
            passwordHash,
          });

          return {
            success: true,
            userId: result.id,
            message: "User created successfully",
          };
        })
    }),

    // Siparişler Yönetimi
    orders: router({
      list: adminProcedure.query(async () => {
        return await db.getAllOrders();
      }),
      
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteOrder(input.id);
          return { success: true };
        }),
      
      sendProductCode: adminProcedure
        .input(z.object({
          orderId: z.number(),
          productCode: z.string().min(1),
        }))
        .mutation(async ({ input }) => {
          await db.updateOrder(input.orderId, { productCode: input.productCode, status: "completed" });
          return { success: true };
        }),
      
      cancel: adminProcedure
        .input(z.object({
          orderId: z.number(),
          reason: z.string().optional(),
        }))
        .mutation(async ({ input }) => {
          const order = await db.getOrderById(input.orderId);
          if (!order) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
          }
          
          if (order.status === "completed" || order.status === "cancelled") {
            throw new TRPCError({ code: "CONFLICT", message: "Cannot cancel completed or cancelled order" });
          }
          
          const user = await db.getUserById(order.userId);
          if (user) {
            const currentBalance = parseFloat(user.balance || "0");
            const refundAmount = parseFloat(order.totalAmount);
            const newBalance = (currentBalance + refundAmount).toFixed(2);
            await db.updateUserBalance(order.userId, parseFloat(newBalance));
          }
          
          await db.updateOrder(input.orderId, { status: "cancelled" });
          return { success: true };
        }),
      
      markAsCompleted: adminProcedure
        .input(z.object({ orderId: z.number() }))
        .mutation(async ({ input }) => {
          const order = await db.getOrderById(input.orderId);
          if (!order) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
          }
          
          if (order.status === "completed") {
            throw new TRPCError({ code: "CONFLICT", message: "Order is already completed" });
          }
          
          if (order.status === "cancelled") {
            throw new TRPCError({ code: "CONFLICT", message: "Cannot complete a cancelled order" });
          }
          
          await db.updateOrder(input.orderId, { status: "completed" });
          return { success: true };
        }),
    }),

    // Ödeme Talepleri Yönetimi
    payments: router({
      list: adminProcedure.query(async () => {
        return await db.getAllPaymentRequests();
      }),
      
      approve: adminProcedure
        .input(z.object({ 
          id: z.number(),
          amount: z.number().min(0.01)
        }))
        .mutation(async ({ input }) => {
          await db.approvePaymentRequest(input.id, input.amount);
          return { success: true };
        }),
      
      reject: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.rejectPaymentRequest(input.id);
          return { success: true };
        }),
    }),

    // Alt Kategori Yönetimi
    subcategories: router({
      listByCategory: adminProcedure
        .input(z.object({ categoryId: z.number() }))
        .query(async ({ input }) => {
          return await db.getSubcategoriesByCategory(input.categoryId);
        }),
      
      create: adminProcedure
        .input(z.object({
          categoryId: z.number(),
          name: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
        }))
        .mutation(async ({ input }) => {
          return await db.createSubcategory({
            ...input,
            isActive: "false",
          });
        }),
      
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          slug: z.string().min(1).optional(),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
          isActive: z.boolean().optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, isActive, ...data } = input;
          const updateData = isActive !== undefined ? { ...data, isActive: isActive ? "true" : "false" } : data;
          await db.updateSubcategory(id, updateData as any);
          return { success: true };
        }),
      
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteSubcategory(input.id);
          return { success: true };
        }),
      
      toggleActive: adminProcedure
        .input(z.object({ 
          id: z.number(),
          isActive: z.boolean()
        }))
        .mutation(async ({ input }) => {
          await db.toggleSubcategoryActive(input.id, input.isActive);
          return { success: true };
        }),
    }),
  }),

  // Talimatlar (Instructions) - Root Level
  instructions: router({
    list: publicProcedure
      .query(async () => {
        return await db.getInstructions();
      }),
    
    listAll: adminProcedure
      .query(async () => {
        return await db.getAllInstructions();
      }),
    
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        order: z.number().default(0),
        isActive: z.enum(["true", "false"]).default("true"),
      }))
      .mutation(async ({ input }) => {
        await db.createInstruction(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        content: z.string().min(1).optional(),
        order: z.number().optional(),
        isActive: z.enum(["true", "false"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateInstruction(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteInstruction(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
