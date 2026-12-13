import express from 'express';
import cors from 'cors';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from './middleware';

const app = express();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'sppcc-yellow-machine-secret-key';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({
    where: { username: username?.trim().toLowerCase() },
    include: { hub: true },
  });

  if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const token = jwt.sign(
    { userId: user.id, username: user.username, role: user.role, hubId: user.hubId },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      hub: user.hub,
    },
  });
});

app.get('/api/equipment', requireAuth, async (req, res) => {
  const where = req.scopedHubId ? { hubId: req.scopedHubId, isActive: true } : { isActive: true };
  const equipment = await prisma.equipment.findMany({
    where,
    include: { hub: { select: { hubCode: true, name: true, county: true } } },
    orderBy: { assetCode: 'asc' },
  });
  res.json(equipment);
});

app.post('/api/reports', requireAuth, async (req, res) => {
  const targetHubId = req.scopedHubId || req.body.hubId;
  if (!targetHubId) {
    return res.status(400).json({ error: 'Hub ID is required' });
  }

  const { reportDate, status, weatherCondition, generalRemarks, fuelLogs = [], oilLogs = [], roadLogs = [] } = req.body;
  const dateObj = new Date(reportDate);

  let totalFuelIssued = 0;
  let totalFuelConsumed = 0;
  let totalFuelRemaining = 0;
  let totalEngineHours = 0;
  let operationalCount = 0;
  let standbyCount = 0;
  let maintenanceCount = 0;
  let breakdownCount = 0;

  const preparedFuelLogs = fuelLogs.map((log: any) => {
    const issued = Number(log.fuelIssuedLiters || 0);
    const consumed = Number(log.fuelConsumedLiters || 0);
    const remaining = Math.max(0, issued - consumed);
    const hours = Number(log.engineHoursWorked || 0);
    const burnRate = hours > 0 ? Number((consumed / hours).toFixed(2)) : 0;

    totalFuelIssued += issued;
    totalFuelConsumed += consumed;
    totalFuelRemaining += remaining;
    totalEngineHours += hours;

    if (log.physicalStatus === 'OPERATIONAL') operationalCount++;
    else if (log.physicalStatus === 'STANDBY_WEATHER_LOGISTICS') standbyCount++;
    else if (log.physicalStatus === 'MINOR_MAINTENANCE') maintenanceCount++;
    else if (log.physicalStatus === 'MECHANICAL_BREAKDOWN') breakdownCount++;

    return {
      equipmentId: log.equipmentId,
      fuelIssuedLiters: issued,
      fuelConsumedLiters: consumed,
      remainingFuelLiters: remaining,
      engineHoursWorked: hours,
      burnRateLitersPerHr: burnRate,
      physicalStatus: log.physicalStatus || 'OPERATIONAL',
      physicalInspectionNotes: log.physicalInspectionNotes || '',
      operatorName: log.operatorName || 'Unassigned',
      operatorBadge: log.operatorBadge || '',
      remarks: log.remarks || '',
    };
  });

  const totalRoadKm = roadLogs.reduce((sum: number, r: any) => sum + Number(r.distanceCoveredKm || 0), 0);
  const hub = await prisma.hub.findUnique({ where: { id: targetHubId } });
  const reportCode = `RPT-${hub?.hubCode}-${reportDate.replace(/-/g, '')}`;

  const savedReport = await prisma.$transaction(async (tx) => {
    const existing = await tx.dailyReport.findUnique({
      where: { hubId_reportDate: { hubId: targetHubId, reportDate: dateObj } },
    });

    if (existing) {
      await tx.fuelLog.deleteMany({ where: { dailyReportId: existing.id } });
      await tx.oilLubricantLog.deleteMany({ where: { dailyReportId: existing.id } });
      await tx.roadWorkLog.deleteMany({ where: { dailyReportId: existing.id } });
    }

    return tx.dailyReport.upsert({
      where: { hubId_reportDate: { hubId: targetHubId, reportDate: dateObj } },
      update: {
        status: status || 'SUBMITTED',
        weatherCondition,
        generalRemarks,
        totalFuelIssuedLiters: totalFuelIssued,
        totalFuelConsumedLiters: totalFuelConsumed,
        totalFuelRemainingLiters: totalFuelRemaining,
        totalEngineHours,
        totalRoadKmCovered: totalRoadKm,
        operationalCount,
        standbyCount,
        maintenanceCount,
        breakdownCount,
        submittedById: req.user!.userId,
        submittedAt: status === 'SUBMITTED' ? new Date() : undefined,
        fuelLogs: { create: preparedFuelLogs },
        oilLubricantLogs: { create: oilLogs },
        roadWorkLogs: { create: roadLogs },
      },
      create: {
        reportCode,
        reportDate: dateObj,
        status: status || 'SUBMITTED',
        hubId: targetHubId,
        weatherCondition,
        generalRemarks,
        totalFuelIssuedLiters: totalFuelIssued,
        totalFuelConsumedLiters: totalFuelConsumed,
        totalFuelRemainingLiters: totalFuelRemaining,
        totalEngineHours,
        totalRoadKmCovered: totalRoadKm,
        operationalCount,
        standbyCount,
        maintenanceCount,
        breakdownCount,
        submittedById: req.user!.userId,
        submittedAt: status === 'SUBMITTED' ? new Date() : undefined,
        fuelLogs: { create: preparedFuelLogs },
        oilLubricantLogs: { create: oilLogs },
        roadWorkLogs: { create: roadLogs },
      },
      include: { hub: true, fuelLogs: true, oilLubricantLogs: true, roadWorkLogs: true },
    });
  });

  res.json(savedReport);
});

app.get('/api/reports', requireAuth, async (req, res) => {
  const { date } = req.query;
  const where: any = {};
  if (req.scopedHubId) where.hubId = req.scopedHubId;
  if (date) where.reportDate = new Date(date as string);

  const reports = await prisma.dailyReport.findMany({
    where,
    include: {
      hub: true,
      submittedBy: { select: { fullName: true, username: true } },
      fuelLogs: { include: { equipment: true } },
      oilLubricantLogs: { include: { equipment: true } },
      roadWorkLogs: true,
    },
    orderBy: [{ reportDate: 'desc' }, { hub: { hubCode: 'asc' } }],
  });

  res.json(reports);
});

app.get('/api/admin/compliance', requireAuth, async (req, res) => {
  if (req.user?.role !== 'SYSTEM_ADMIN') {
    return res.status(403).json({ error: 'System Administrator access required' });
  }

  const targetDate = req.query.date ? new Date(req.query.date as string) : new Date();
  targetDate.setUTCHours(0, 0, 0, 0);

  const hubs = await prisma.hub.findMany({
    orderBy: { hubCode: 'asc' },
    include: {
      _count: { select: { equipment: true } },
      dailyReports: {
        where: { reportDate: targetDate },
        include: { submittedBy: { select: { fullName: true } } },
      },
    },
  });

  res.json(hubs);
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SPPCC Fleet Server running on port ${PORT}`));
