import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import {
  cancelOrder,
  confirmTransaction,
  createOrder,
  getOrders,
  getSalesDatabase,
  getUserTransactions,
  getWishlist,
  initiateTransaction,
  loginOrRegisterGoogleUser,
  loginUser,
  logoutUser,
  registerUser,
  removeUserGPay,
  saveUserGPay,
  saveWishlist,
  updateOrderStatus,
  updateUserProfile,
  userForToken,
} from "../mockDb";

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  const bearer = (req: express.Request) => req.headers.authorization?.replace(/^Bearer\s+/i, "");
  app.get("/api/mock/auth/config", (_req, res) => {
    const googleClientId =
      process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "";
    return res.json({ googleClientId });
  });
  app.post("/api/mock/auth/google", async (req, res) => {
    const credential = typeof req.body?.credential === "string" ? req.body.credential.trim() : "";
    if (!credential) {
      return res.status(400).json({ error: "Missing Google sign-in credential." });
    }
    const configuredClientId =
      process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "";
    if (!configuredClientId) {
      return res.status(503).json({
        error: "Google OAuth Client ID is not configured. Add GOOGLE_CLIENT_ID to your .env file and restart the server.",
      });
    }
    try {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({ error: "Invalid or expired Google ID token." });
      }
      const claims = (await verifyRes.json()) as {
        aud?: string;
        sub?: string;
        email?: string;
        email_verified?: string;
        name?: string;
        picture?: string;
      };
      if (claims.aud !== configuredClientId) {
        return res.status(401).json({ error: "Google token audience does not match GOOGLE_CLIENT_ID." });
      }
      if (!claims.email || claims.email_verified !== "true" || !claims.sub) {
        return res.status(401).json({ error: "Google account email is not verified." });
      }
      const session = loginOrRegisterGoogleUser({
        googleId: claims.sub,
        email: claims.email,
        name: claims.name || claims.email.split("@")[0],
        avatar: claims.picture,
      });
      return res.json(session);
    } catch {
      return res.status(500).json({ error: "Could not verify Google sign-in right now." });
    }
  });
  app.post("/api/mock/auth/register", (req, res) => {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Name, email, and a 6+ character password are required." });
    }
    try {
      return res.status(201).json(registerUser(name, email, password));
    } catch (error) {
      return res.status(409).json({ error: error instanceof Error ? error.message : "Unable to create account." });
    }
  });
  app.post("/api/mock/auth/login", (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || typeof password !== "string" || !password.length) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    try {
      return res.json(loginUser(email, password));
    } catch (error) {
      return res.status(401).json({ error: error instanceof Error ? error.message : "Unable to sign in." });
    }
  });
  app.get("/api/mock/auth/me", (req, res) => {
    const token = bearer(req);
    const user = userForToken(token);
    if (!user) return res.status(401).json({ error: "Not signed in." });
    const wishlist = getWishlist(token) ?? [];
    return res.json({ user, wishlist });
  });
  app.patch("/api/mock/auth/profile", (req, res) => {
    const user = updateUserProfile(bearer(req), req.body ?? {});
    return user ? res.json({ user }) : res.status(401).json({ error: "Not signed in." });
  });
  app.put("/api/mock/auth/gpay", (req, res) => {
    try {
      const user = saveUserGPay(bearer(req), req.body ?? {});
      return user ? res.json({ user }) : res.status(401).json({ error: "Not signed in." });
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Invalid UPI ID." });
    }
  });
  app.delete("/api/mock/auth/gpay", (req, res) => {
    const user = removeUserGPay(bearer(req));
    return user ? res.json({ user }) : res.status(401).json({ error: "Not signed in." });
  });
  app.post("/api/mock/auth/logout", (req, res) => {
    logoutUser(bearer(req));
    return res.json({ ok: true });
  });
  app.get("/api/mock/wishlist", (req, res) => {
    const wishlist = getWishlist(bearer(req));
    return wishlist ? res.json({ wishlist }) : res.status(401).json({ error: "Not signed in." });
  });
  app.put("/api/mock/wishlist", (req, res) => {
    const productIds = Array.isArray(req.body?.productIds) ? req.body.productIds : [];
    const wishlist = saveWishlist(bearer(req), productIds);
    return wishlist ? res.json({ wishlist }) : res.status(401).json({ error: "Not signed in." });
  });
  app.get("/api/mock/orders", (req, res) => {
    const orders = getOrders(bearer(req));
    return orders ? res.json({ orders }) : res.status(401).json({ error: "Not signed in." });
  });
  app.post("/api/mock/orders", (req, res) => {
    const order = createOrder(bearer(req), req.body);
    return order ? res.status(201).json({ order }) : res.status(401).json({ error: "Not signed in." });
  });
  app.post("/api/mock/orders/:number/cancel", (req, res) => {
    const result = cancelOrder(bearer(req), req.params.number);
    if (result === undefined) return res.status(401).json({ error: "Not signed in." });
    if (result === null) return res.status(404).json({ error: "Order not found." });
    return res.json({ order: result });
  });
  // Realistic Transaction / Payment Gateway endpoints
  app.get("/api/mock/transactions", (req, res) => {
    const transactions = getUserTransactions(bearer(req));
    return transactions ? res.json({ transactions }) : res.status(401).json({ error: "Not signed in." });
  });
  app.post("/api/mock/transactions/initiate", (req, res) => {
    try {
      const session = initiateTransaction(bearer(req), req.body ?? {});
      return session ? res.status(201).json({ session }) : res.status(401).json({ error: "Not signed in." });
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Could not initiate payment." });
    }
  });
  app.post("/api/mock/transactions/confirm", (req, res) => {
    try {
      const result = confirmTransaction(bearer(req), req.body ?? {});
      return result ? res.status(201).json(result) : res.status(401).json({ error: "Not signed in." });
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Payment verification failed." });
    }
  });
  // Buyers & Sales Database endpoints
  app.get("/api/mock/admin/sales", (_req, res) => {
    return res.json(getSalesDatabase());
  });
  app.patch("/api/mock/admin/orders/:number/status", (req, res) => {
    try {
      const updated = updateOrderStatus(req.params.number, String(req.body?.status || ""));
      if (!updated) return res.status(404).json({ error: "Order not found." });
      return res.json(updated);
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Invalid status update." });
    }
  });
  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
  if (process.env.NODE_ENV === "development") await setupVite(app, server); else serveStatic(app);
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}
startServer().catch(error => { console.error(error); process.exit(1); });
