import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Prisma, PrismaClient } from "@prisma/client";

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT || 10000);
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

interface AuthPayload {
  userId: string;
  username: string;
  role: string;
  hubId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "../public")));

function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Authentication token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.auth = decoded;
    return next();
  } catch {
    return res.status(403).json({ error: "Invalid or expired token" });
  }
}

function buildFuelStockSummary(hub: {
  id: string;
  code: string | null;
  name: string;
  county: string;
  location: string | null;
  fuelStockLiters: number;
  fuelTankerCapacityL: number;
  lowStockThresholdL: number;
  avgDailyFuelBurnL: number;
}) {
  const effectiveBurn = hub.avgDailyFuelBurnL > 0 ? hub.avgDailyFuelBurnL : 250;
  const estimatedDaysRemaining = Number((hub.fuelStockLiters / effectiveBurn).toFixed(1));
  const isLowStock = hub.fuelStockLiters <= hub.lowStockThresholdL;
  const fillPercent =
    hub.fuelTankerCapacityL > 0
      ? Number(Math.min(100, (hub.fuelStockLiters / hub.fuelTankerCapacityL) * 100).toFixed(1))
      : 0;

  return {
    hubId: hub.id,
    hubCode: hub.code,
    hubName: hub.name,
    county: hub.county,
    location: hub.location,
    fuelStockLiters: Number(hub.fuelStockLiters.toFixed(2)),
    fuelTankerCapacityL: hub.fuelTankerCapacityL,
    lowStockThresholdL: hub.lowStockThresholdL,
    avgDailyFuelBurnL: effectiveBurn,
    estimatedDaysRemaining,
    isLowStock,
    fillPercent,
  };
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "sppcc-fleet-reporting", timestamp: new Date().toISOString() });
});

app.post("/api/auth/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body as { username?: string; password?: string };
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() },
      include: { hub: true },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const payload: AuthPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      hubId: user.hubId,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        hubId: user.hubId,
        hub: user.hub,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Authentication failed" });
  }
});

app.get("/api/hubs", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const whereClause = auth.role === "ADMIN" ? {} : { id: auth.hubId || "__none__" };

    const hubs = await prisma.hub.findMany({
      where: whereClause,
      orderBy: { code: "asc" },
      include: {
        equipment: { orderBy: { assetId: "asc" } },
        dailyReports: { orderBy: { reportDate: "desc" }, take: 5 },
      },
    });

    const enriched = hubs.map((h) => ({
      ...h,
      fuelStockSummary: buildFuelStockSummary(h),
    }));

    return res.json({ hubs: enriched });
  } catch (error) {
    console.error("GET /api/hubs error:", error);
    return res.status(500).json({ error: "Failed to load hubs" });
  }
});

app.get("/api/equipment", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const requestedHubId = typeof req.query.hubId === "string" ? req.query.hubId : undefined;

    if (auth.role !== "ADMIN") {
      if (!auth.hubId) {
        return res.status(403).json({ error: "No hub assigned to user" });
      }
      const equipment = await prisma.equipment.findMany({
        where: { hubId: auth.hubId },
        orderBy: { assetId: "asc" },
        include: { hub: true },
      });
      return res.json({ equipment });
    }

    const equipment = await prisma.equipment.findMany({
      where: requestedHubId ? { hubId: requestedHubId } : {},
      orderBy: { assetId: "asc" },
      include: { hub: true },
    });
    return res.json({ equipment });
  } catch (error) {
    console.error("GET /api/equipment error:", error);
    return res.status(500).json({ error: "Failed to fetch equipment" });
  }
});

app.get("/api/fuel-stock", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const whereClause = auth.role === "ADMIN" ? {} : { id: auth.hubId || "__none__" };

    const hubs = await prisma.hub.findMany({
      where: whereClause,
      orderBy: { code: "asc" },
      include: {
        fuelStockTransactions: {
          orderBy: { recordedAt: "desc" },
          take: 10,
        },
      },
    });

    const hubBalances = hubs.map((h) => ({
      ...buildFuelStockSummary(h),
      recentTransactions: h.fuelStockTransactions,
    }));

    const countyMap = new Map<
      string,
      {
        county: string;
        hubCount: number;
        totalFuelStockLiters: number;
        totalCapacityLiters: number;
        totalAvgDailyFuelBurnL: number;
        estimatedDaysRemaining: number;
        lowStockHubs: number;
      }
    >();

    for (const item of hubBalances) {
      const current = countyMap.get(item.county) || {
        county: item.county,
        hubCount: 0,
        totalFuelStockLiters: 0,
        totalCapacityLiters: 0,
        totalAvgDailyFuelBurnL: 0,
        estimatedDaysRemaining: 0,
        lowStockHubs: 0,
      };
      current.hubCount += 1;
      current.totalFuelStockLiters = Number((current.totalFuelStockLiters + item.fuelStockLiters).toFixed(2));
      current.totalCapacityLiters += item.fuelTankerCapacityL;
      current.totalAvgDailyFuelBurnL += item.avgDailyFuelBurnL;
      if (item.isLowStock) current.lowStockHubs += 1;
      countyMap.set(item.county, current);
    }

    const countyBalances = Array.from(countyMap.values())
      .map((c) => ({
        ...c,
        estimatedDaysRemaining: Number(
          (c.totalFuelStockLiters / Math.max(1, c.totalAvgDailyFuelBurnL)).toFixed(1)
        ),
      }))
      .sort((a, b) => a.county.localeCompare(b.county));

    return res.json({
      hubBalances,
      countyBalances,
      totalNationalFuelLiters: Number(
        hubBalances.reduce((acc, h) => acc + h.fuelStockLiters, 0).toFixed(2)
      ),
    });
  } catch (error) {
    console.error("GET /api/fuel-stock error:", error);
    return res.status(500).json({ error: "Failed to load fuel stock balances" });
  }
});

app.post("/api/fuel-stock/topup", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const { hubId, litersAdded, tankerRef, notes } = req.body as {
      hubId?: string;
      litersAdded?: number;
      tankerRef?: string;
      notes?: string;
    };

    const targetHubId = auth.role === "ADMIN" ? hubId : auth.hubId;
    if (!targetHubId) {
      return res.status(400).json({ error: "Target hubId is required" });
    }

    const amount = Number(litersAdded);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: "litersAdded must be a positive number" });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const hub = await tx.hub.findUnique({ where: { id: targetHubId } });
      if (!hub) {
        throw new Error("HUB_NOT_FOUND");
      }

      const nextBalance = Number((hub.fuelStockLiters + amount).toFixed(2));
      const updatedHub = await tx.hub.update({
        where: { id: hub.id },
        data: { fuelStockLiters: nextBalance },
      });

      const log = await tx.fuelStockLog.create({
        data: {
          hubId: hub.id,
          entryType: "TANKER_TOPUP",
          deltaLiters: amount,
          balanceAfterLiters: nextBalance,
          tankerRef: tankerRef || null,
          notes: notes || "Fuel tanker delivery top-up",
        },
      });

      return { updatedHub, log };
    });

    return res.status(201).json({
      summary: buildFuelStockSummary(updated.updatedHub),
      transaction: updated.log,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "HUB_NOT_FOUND") {
      return res.status(404).json({ error: "Hub not found" });
    }
    console.error("POST /api/fuel-stock/topup error:", error);
    return res.status(500).json({ error: "Failed to record fuel tanker top-up" });
  }
});

app.get("/api/reports", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const requestedHubId = typeof req.query.hubId === "string" ? req.query.hubId : undefined;
    const where: Prisma.DailyReportWhereInput = {};

    if (auth.role !== "ADMIN") {
      if (!auth.hubId) {
        return res.status(403).json({ error: "No hub assigned to user" });
      }
      where.hubId = auth.hubId;
    } else if (requestedHubId) {
      where.hubId = requestedHubId;
    }

    const reports = await prisma.dailyReport.findMany({
      where,
      orderBy: [{ reportDate: "desc" }, { createdAt: "desc" }],
      include: {
        hub: true,
        fuelLogs: true,
        oilLogs: true,
        roadWorkLogs: true,
      },
    });

    return res.json({ reports });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return res.status(500).json({ error: "Failed to load daily reports" });
  }
});

app.post("/api/reports", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const body = req.body as {
      hubId?: string;
      reportDate?: string;
      tankerReceivedL?: number;
      remarks?: string;
      fuelLogs?: Array<{
        equipmentId: string;
        fuelIssuedL?: number;
        fuelConsumedL?: number;
        hoursWorked?: number;
        physicalStatus?: string;
        operatorName?: string;
        inspectionNotes?: string;
      }>;
      oilLogs?: Array<{
        equipmentId: string;
        engineOil15w40L?: number;
        hydraulicAw68L?: number;
        gearOilL?: number;
        greaseKg?: number;
        coolantL?: number;
        serviceNotes?: string;
      }>;
      roadWorkLogs?: Array<{
        corridorName: string;
        activityType: string;
        kmCompleted?: number;
        notes?: string;
      }>;
    };

    const targetHubId = auth.role === "ADMIN" ? body.hubId : auth.hubId;
    if (!targetHubId) {
      return res.status(400).json({ error: "hubId is required" });
    }

    const reportDate = body.reportDate || new Date().toISOString().slice(0, 10);
    const incomingFuelLogs = Array.isArray(body.fuelLogs) ? body.fuelLogs : [];
    const incomingOilLogs = Array.isArray(body.oilLogs) ? body.oilLogs : [];
    const incomingRoadLogs = Array.isArray(body.roadWorkLogs) ? body.roadWorkLogs : [];

    const requestedEquipmentIds = Array.from(
      new Set([
        ...incomingFuelLogs.map((r) => r.equipmentId).filter(Boolean),
        ...incomingOilLogs.map((r) => r.equipmentId).filter(Boolean),
      ])
    );

    if (requestedEquipmentIds.length > 0) {
      const existingEquipment = await prisma.equipment.findMany({
        where: { id: { in: requestedEquipmentIds } },
        select: { id: true },
      });
      const validIds = new Set(existingEquipment.map((e) => e.id));
      const invalidIds = requestedEquipmentIds.filter((id) => !validIds.has(id));
      if (invalidIds.length > 0) {
        return res.status(400).json({
          error: "Invalid equipmentId in report logs",
          invalidEquipmentIds: invalidIds,
        });
      }
    }

    const totalIssuedFromTanker = Number(
      incomingFuelLogs
        .reduce((sum, row) => sum + Math.max(0, Number(row.fuelIssuedL || 0)), 0)
        .toFixed(2)
    );
    const tankerReceivedL = Number(Math.max(0, Number(body.tankerReceivedL || 0)).toFixed(2));

    const result = await prisma.$transaction(async (tx) => {
      const hub = await tx.hub.findUnique({ where: { id: targetHubId } });
      if (!hub) {
        throw new Error("HUB_NOT_FOUND");
      }

      const existingReport = await tx.dailyReport.findUnique({
        where: {
          hubId_reportDate: {
            hubId: hub.id,
            reportDate,
          },
        },
        include: {
          fuelLogs: true,
        },
      });

      const priorReceivedL = existingReport
        ? Number(existingReport.hubDepotDieselReceivedL.toFixed(2))
        : 0;
      const priorIssuedFromTanker = existingReport
        ? Number(
            existingReport.fuelLogs
              .reduce((sum, row) => sum + Math.max(0, Number(row.fuelIssuedL || 0)), 0)
              .toFixed(2)
          )
        : 0;

      const priorNetChange = priorReceivedL - priorIssuedFromTanker;
      const newNetChange = tankerReceivedL - totalIssuedFromTanker;
      const netStockDelta = Number((newNetChange - priorNetChange).toFixed(2));

      const openingStock = existingReport
        ? Number(existingReport.hubDepotDieselOpeningL.toFixed(2))
        : Number(hub.fuelStockLiters.toFixed(2));

      const closingStock = Number(
        Math.max(0, Number(hub.fuelStockLiters.toFixed(2)) + netStockDelta).toFixed(2)
      );

      const updatedAvgBurn =
        totalIssuedFromTanker > 0
          ? Number(((hub.avgDailyFuelBurnL * 4 + totalIssuedFromTanker) / 5).toFixed(1))
          : hub.avgDailyFuelBurnL;

      const report = await tx.dailyReport.upsert({
        where: {
          hubId_reportDate: {
            hubId: hub.id,
            reportDate,
          },
        },
        update: {
          submittedById: auth.userId,
          status: "SUBMITTED",
          hubDepotDieselOpeningL: openingStock,
          hubDepotDieselReceivedL: tankerReceivedL,
          hubDepotDieselClosingL: closingStock,
          remarks: body.remarks || null,
          fuelLogs: {
            deleteMany: {},
            create: incomingFuelLogs.map((row) => {
              const issued = Math.max(0, Number(row.fuelIssuedL || 0));
              const consumed = Math.max(0, Number(row.fuelConsumedL || 0));
              return {
                equipmentId: row.equipmentId,
                fuelIssuedL: issued,
                fuelConsumedL: consumed,
                fuelRemainingL: Number(Math.max(0, issued - consumed).toFixed(2)),
                hoursWorked: Math.max(0, Number(row.hoursWorked || 0)),
                physicalStatus: row.physicalStatus || "Operational",
                operatorName: row.operatorName || null,
                inspectionNotes: row.inspectionNotes || null,
              };
            }),
          },
          oilLogs: {
            deleteMany: {},
            create: incomingOilLogs.map((row) => ({
              equipmentId: row.equipmentId,
              engineOil15w40L: Math.max(0, Number(row.engineOil15w40L || 0)),
              hydraulicAw68L: Math.max(0, Number(row.hydraulicAw68L || 0)),
              gearOilL: Math.max(0, Number(row.gearOilL || 0)),
              greaseKg: Math.max(0, Number(row.greaseKg || 0)),
              coolantL: Math.max(0, Number(row.coolantL || 0)),
              serviceNotes: row.serviceNotes || null,
            })),
          },
          roadWorkLogs: {
            deleteMany: {},
            create: incomingRoadLogs.map((row) => ({
              corridorName: row.corridorName,
              activityType: row.activityType,
              kmCompleted: Math.max(0, Number(row.kmCompleted || 0)),
              notes: row.notes || null,
            })),
          },
        },
        create: {
          hubId: hub.id,
          reportDate,
          submittedById: auth.userId,
          status: "SUBMITTED",
          hubDepotDieselOpeningL: openingStock,
          hubDepotDieselReceivedL: tankerReceivedL,
          hubDepotDieselClosingL: closingStock,
          remarks: body.remarks || null,
          fuelLogs: {
            create: incomingFuelLogs.map((row) => {
              const issued = Math.max(0, Number(row.fuelIssuedL || 0));
              const consumed = Math.max(0, Number(row.fuelConsumedL || 0));
              return {
                equipmentId: row.equipmentId,
                fuelIssuedL: issued,
                fuelConsumedL: consumed,
                fuelRemainingL: Number(Math.max(0, issued - consumed).toFixed(2)),
                hoursWorked: Math.max(0, Number(row.hoursWorked || 0)),
                physicalStatus: row.physicalStatus || "Operational",
                operatorName: row.operatorName || null,
                inspectionNotes: row.inspectionNotes || null,
              };
            }),
          },
          oilLogs: {
            create: incomingOilLogs.map((row) => ({
              equipmentId: row.equipmentId,
              engineOil15w40L: Math.max(0, Number(row.engineOil15w40L || 0)),
              hydraulicAw68L: Math.max(0, Number(row.hydraulicAw68L || 0)),
              gearOilL: Math.max(0, Number(row.gearOilL || 0)),
              greaseKg: Math.max(0, Number(row.greaseKg || 0)),
              coolantL: Math.max(0, Number(row.coolantL || 0)),
              serviceNotes: row.serviceNotes || null,
            })),
          },
          roadWorkLogs: {
            create: incomingRoadLogs.map((row) => ({
              corridorName: row.corridorName,
              activityType: row.activityType,
              kmCompleted: Math.max(0, Number(row.kmCompleted || 0)),
              notes: row.notes || null,
            })),
          },
        },
        include: {
          fuelLogs: true,
          oilLogs: true,
          roadWorkLogs: true,
        },
      });

      const updatedHub = await tx.hub.update({
        where: { id: hub.id },
        data: {
          fuelStockLiters: closingStock,
          avgDailyFuelBurnL: updatedAvgBurn,
        },
      });

      const receivedDelta = Number((tankerReceivedL - priorReceivedL).toFixed(2));
      if (receivedDelta !== 0) {
        const balanceAfterTopup = Number(
          Math.max(0, Number(hub.fuelStockLiters.toFixed(2)) + receivedDelta).toFixed(2)
        );
        await tx.fuelStockLog.create({
          data: {
            hubId: hub.id,
            entryType: "TANKER_TOPUP",
            deltaLiters: receivedDelta,
            balanceAfterLiters: balanceAfterTopup,
            notes: existingReport
              ? `Daily report (${reportDate}) revised fuel tanker top-up (was ${priorReceivedL}L, now ${tankerReceivedL}L)`
              : `Daily report (${reportDate}) fuel tanker top-up`,
          },
        });
      }

      const issuedDelta = Number((totalIssuedFromTanker - priorIssuedFromTanker).toFixed(2));
      if (issuedDelta !== 0) {
        await tx.fuelStockLog.create({
          data: {
            hubId: hub.id,
            entryType: "DAILY_ISSUE",
            deltaLiters: -issuedDelta,
            balanceAfterLiters: closingStock,
            notes: existingReport
              ? `Daily report (${reportDate}) revised fuel issued (was ${priorIssuedFromTanker}L, now ${totalIssuedFromTanker}L)`
              : `Daily report (${reportDate}) fuel issued across ${incomingFuelLogs.filter((r) => (r.fuelIssuedL || 0) > 0).length} equipment unit(s)`,
          },
        });
      }

      return { report, updatedHub };
    });

    return res.status(201).json({
      report: result.report,
      fuelStockSummary: buildFuelStockSummary(result.updatedHub),
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "HUB_NOT_FOUND") {
      return res.status(404).json({ error: "Hub not found" });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return res.status(400).json({ error: "Referenced record does not exist" });
    }
    console.error("POST /api/reports error:", error);
    return res.status(500).json({ error: "Failed to save daily report" });
  }
});
app.delete("/api/reports/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const reportId = req.params.id;

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.dailyReport.findUnique({
        where: { id: reportId },
        include: { fuelLogs: true, hub: true },
      });

      if (!existing) {
        throw new Error("REPORT_NOT_FOUND");
      }

      if (auth.role !== "ADMIN" && existing.hubId !== auth.hubId) {
        throw new Error("FORBIDDEN");
      }

      const issuedFromTanker = Number(
        existing.fuelLogs
          .reduce((sum, row) => sum + Math.max(0, Number(row.fuelIssuedL || 0)), 0)
          .toFixed(2)
      );
      const receivedL = Number(existing.hubDepotDieselReceivedL || 0);
      const netDeltaToReverse = Number((receivedL - issuedFromTanker).toFixed(2));

      const restoredStock = Number(
        Math.max(0, Number(existing.hub.fuelStockLiters || 0) - netDeltaToReverse).toFixed(2)
      );

      const updatedHub = await tx.hub.update({
        where: { id: existing.hubId },
        data: { fuelStockLiters: restoredStock },
      });

      await tx.dailyReport.delete({
        where: { id: reportId },
      });

      return { updatedHub };
    });

    return res.json({
      deletedId: reportId,
      fuelStockSummary: buildFuelStockSummary(result.updatedHub),
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "REPORT_NOT_FOUND") {
      return res.status(404).json({ error: "Report not found" });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return res.status(403).json({ error: "Not authorized to delete this report" });
    }
    console.error("DELETE /api/reports/:id error:", error);
    return res.status(500).json({ error: "Failed to delete report" });
  }
});

app.delete("/api/fuel-stock/transactions/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const auth = req.auth!;
    const txId = req.params.id;

    const result = await prisma.$transaction(async (tx) => {
      const log = await tx.fuelStockLog.findUnique({
        where: { id: txId },
        include: { hub: true },
      });

      if (!log) {
        throw new Error("TX_NOT_FOUND");
      }

      if (auth.role !== "ADMIN" && log.hubId !== auth.hubId) {
        throw new Error("FORBIDDEN");
      }

      const restoredStock = Number(
        Math.max(0, Number(log.hub.fuelStockLiters || 0) - Number(log.deltaLiters || 0)).toFixed(2)
      );

      const updatedHub = await tx.hub.update({
        where: { id: log.hubId },
        data: { fuelStockLiters: restoredStock },
      });

      await tx.fuelStockLog.delete({
        where: { id: txId },
      });

      return { updatedHub };
    });

    return res.json({
      deletedId: txId,
      summary: buildFuelStockSummary(result.updatedHub),
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "TX_NOT_FOUND") {
      return res.status(404).json({ error: "Transaction not found" });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return res.status(403).json({ error: "Not authorized to delete this transaction" });
    }
    console.error("DELETE /api/fuel-stock/transactions/:id error:", error);
    return res.status(500).json({ error: "Failed to delete fuel stock transaction" });
  }
});
app.get("*", (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

const server = app.listen(PORT, () => {
  console.log(`SPPCC Fleet Server running on port ${PORT}`);
});

process.on("SIGTERM", async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});