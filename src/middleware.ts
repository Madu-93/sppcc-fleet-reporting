import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthUser {
  userId: string;
  username: string;
  role: string;
  hubId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      scopedHubId?: string | null;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || "sppcc-yellow-machine-secret-key";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    req.user = decoded;

    const isAdmin = decoded.role === "ADMIN" || decoded.role === "SYSTEM_ADMIN";
    if (!isAdmin) {
      if (!decoded.hubId) {
        return res.status(403).json({ error: "Hub Coordinator is not assigned to a Hub." });
      }
      req.scopedHubId = decoded.hubId;
    } else {
      req.scopedHubId = typeof req.query.hubId === "string" ? req.query.hubId : null;
    }

    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }
}