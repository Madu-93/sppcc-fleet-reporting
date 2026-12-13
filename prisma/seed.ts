import { PrismaClient, UserRole, EquipmentType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const HUBS_DATA = [
  { code: 'HUB-01', name: 'Hub 01 — Montserrado Central (Monrovia)', county: 'Montserrado', base: 'Paynesville Depot', corridor: 'Monrovia – Robertsfield – Marshall Corridor' },
  { code: 'HUB-02', name: 'Hub 02 — Margibi (Kakata)', county: 'Margibi', base: 'Kakata Yard', corridor: 'Kakata – Salala – Bong Mines Road' },
  { code: 'HUB-03', name: 'Hub 03 — Grand Bassa (Buchanan)', county: 'Grand Bassa', base: 'Buchanan Compound', corridor: 'Buchanan – Compound #3 – Rivercess Border' },
  { code: 'HUB-04', name: 'Hub 04 — Bong North (Gbarnga)', county: 'Bong', base: 'Gbarnga Central Base', corridor: 'Gbarnga – Jorwah – Guinea Border' },
  { code: 'HUB-05', name: 'Hub 05 — Bong South (Totota)', county: 'Bong', base: 'Totota Sub-Depot', corridor: 'Totota – Sanoyea – Palala Road' },
  { code: 'HUB-06', name: 'Hub 06 — Nimba North (Sanniquellie)', county: 'Nimba', base: 'Sanniquellie Yard', corridor: 'Karnplay – Gborplay – Yekepa Corridor' },
  { code: 'HUB-07', name: 'Hub 07 — Nimba South (Tappita)', county: 'Nimba', base: 'Tappita Base', corridor: 'Tartuo – Beo Yoolar – Kpein – Douyee' },
  { code: 'HUB-08', name: 'Hub 08 — Lofa North (Voinjama)', county: 'Lofa', base: 'Voinjama Depot', corridor: 'Gbanway – Kpaiyea – Zorzor Road' },
  { code: 'HUB-09', name: 'Hub 09 — Lofa South (Foya)', county: 'Lofa', base: 'Foya Agricultural Hub', corridor: 'Konaber – Yegbedu – Hangala – Passolahun' },
  { code: 'HUB-10', name: 'Hub 10 — Grand Cape Mount (Robertsport)', county: 'Grand Cape Mount', base: 'Sinje Base', corridor: 'Bo Waterside – Medina – Robertsport' },
  { code: 'HUB-11', name: 'Hub 11 — Bomi (Tubmanburg)', county: 'Bomi', base: 'Tubmanburg Yard', corridor: 'Clay – Tubmanburg – Suehn Mecca' },
  { code: 'HUB-12', name: 'Hub 12 — Gbarpolu (Bopolu)', county: 'Gbarpolu', base: 'Bopolu Forward Base', corridor: 'Bopolu – Belle Yella – Fassama Road' },
  { code: 'HUB-13', name: 'Hub 13 — Grand Gedeh (Zwedru)', county: 'Grand Gedeh', base: 'Zwedru Depot', corridor: 'Zwedru – Toe Town – Ivory Coast Border' },
  { code: 'HUB-14', name: 'Hub 14 — Sinoe (Greenville)', county: 'Sinoe', base: 'Greenville Base', corridor: 'Greenville – Juarzon – Pyne Town' },
  { code: 'HUB-15', name: 'Hub 15 — Rivercess (Cestos City)', county: 'Rivercess', base: 'Cestos Yard', corridor: 'Timbo – Cestos City – Yarpah Town' },
  { code: 'HUB-16', name: 'Hub 16 — Grand Kru (Barclayville)', county: 'Grand Kru', base: 'Barclayville Base', corridor: 'Barclayville – Sasstown – Picnicess' },
  { code: 'HUB-17', name: 'Hub 17 — Maryland (Harper)', county: 'Maryland', base: 'Harper Depot', corridor: 'Pleebo – Harper – Cavalla Corridor' },
  { code: 'HUB-18', name: 'Hub 18 — River Gee (Fish Town)', county: 'River Gee', base: 'Fish Town Yard', corridor: 'Fish Town – Karloken – Webbo' },
  { code: 'HUB-19', name: 'Hub 19 — Special Rapid Response Unit', county: 'National', base: 'SPPCC Mobile Logistics', corridor: 'Emergency Bridge & Culvert Intervention' },
];

async function main() {
  const defaultPasswordHash = await bcrypt.hash('SPPCC@2026', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@sppcc.gov.lr',
      passwordHash: defaultPasswordHash,
      fullName: 'Victor Madu Bundor (Data Supervisor)',
      role: UserRole.SYSTEM_ADMIN,
      hubId: null,
    },
  });

  for (let i = 0; i < HUBS_DATA.length; i++) {
    const h = HUBS_DATA[i];
    const hub = await prisma.hub.upsert({
      where: { hubCode: h.code },
      update: {},
      create: {
        hubCode: h.code,
        name: h.name,
        county: h.county,
        baseLocation: h.base,
        primaryCorridor: h.corridor,
      },
    });

    const num = String(i + 1).padStart(2, '0');
    await prisma.user.upsert({
      where: { username: `hub${num}` },
      update: {},
      create: {
        username: `hub${num}`,
        email: `hub${num}@sppcc.gov.lr`,
        passwordHash: defaultPasswordHash,
        fullName: `Hub ${num} Field Coordinator`,
        role: UserRole.HUB_COORDINATOR,
        hubId: hub.id,
      },
    });

    const starterFleet = [
      { code: `YM-${num}-EXC01`, type: EquipmentType.EXCAVATOR, model: 'CAT 320D2 Hydraulic Excavator' },
      { code: `YM-${num}-GRD01`, type: EquipmentType.MOTOR_GRADER, model: 'Shantui SG21-3 Motor Grader' },
      { code: `YM-${num}-DMP01`, type: EquipmentType.DUMP_TRUCK, model: 'Sinotruk Howo 6x4 Dump Truck' },
    ];

    for (const eq of starterFleet) {
      await prisma.equipment.upsert({
        where: { assetCode: eq.code },
        update: {},
        create: {
          assetCode: eq.code,
          equipmentType: eq.type,
          makeModel: eq.model,
          hubId: hub.id,
        },
      });
    }
  }

  console.log('Seed completed: 1 System Admin + 19 Isolated Hub Accounts created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
