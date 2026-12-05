import { NextRequest, NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { COL } from "@/lib/collections";

/**
 * /admin için SUNUCU tarafı koruma. Servis hesabı gerekmez:
 * 1) Firebase ID token'ı Google'ın açık anahtarlarıyla doğrular.
 * 2) Kullanıcının kendi token'ıyla Firestore REST'ten kendi bilsem_users/{uid} belgesini okur
 *    (Firestore kuralları devrede) ve role === "admin" mi bakar.
 * Not: Bu kontrol sayfa kabuğunu korur. Asıl veri güvenliği Firestore kurallarındadır.
 */
const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!;
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

async function isAdmin(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${PROJECT_ID}`,
      audience: PROJECT_ID,
    });
    const uid = payload.sub;
    if (!uid) return false;
    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COL.users}/${uid}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) return false;
    const doc = await res.json();
    return doc?.fields?.role?.stringValue === "admin";
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("bilsem_token")?.value;
  if (token && (await isAdmin(token))) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = token ? "/" : "/giris";
  url.search = token ? "" : `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*"] };
