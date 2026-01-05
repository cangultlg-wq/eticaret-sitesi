import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { jwtVerify } from "jose";
import { COOKIE_NAME } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";
import * as db from "../db";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    // Özel giriş sistemi için JWT token doğrulaması
    const cookies = parseCookieHeader(opts.req.headers.cookie || "");
    const sessionCookie = cookies[COOKIE_NAME];
    
    if (sessionCookie) {
      try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret');
        const { payload } = await jwtVerify(sessionCookie, secret, {
          algorithms: ['HS256'],
        });
        
        const userId = payload.userId as string;
        if (userId) {
          const userRecord = await db.getUserById(parseInt(userId, 10));
          if (userRecord) {
            user = userRecord;
          }
        }
      } catch (jwtError) {
        // JWT doğrulaması başarısız - Manus OAuth'u dene
        try {
          user = await sdk.authenticateRequest(opts.req);
        } catch {
          user = null;
        }
      }
    }
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
