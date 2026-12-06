import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  Competition,
  PaymentStatus,
  PrismaClient,
  SubCompetition,
} from "@prisma/client";
import bcrypt from "bcrypt";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function seedUsers() {
  const passwordHash = await bcrypt.hash("Omits19th!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@omits.id" },
    update: {
      name: "Admin Panitia OMITS",
      isVerified: true,
    },
    create: {
      name: "Admin Panitia OMITS",
      email: "admin@omits.id",
      password: passwordHash,
      isVerified: true,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "nadia@omits.id" },
    update: {
      name: "Nadia Putri Ramadhani",
      isVerified: true,
    },
    create: {
      name: "Nadia Putri Ramadhani",
      email: "nadia@omits.id",
      password: passwordHash,
      isVerified: true,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "raka@omits.id" },
    update: {
      name: "Raka Pratama Wijaya",
      isVerified: true,
    },
    create: {
      name: "Raka Pratama Wijaya",
      email: "raka@omits.id",
      password: passwordHash,
      isVerified: true,
    },
  });

  return { admin, user, user2 };
}

async function seedPostals() {
  const postals = [
    {
      code: 60111,
      district: "Sukolilo",
      regency: "Kota Surabaya",
      province: "Jawa Timur",
      region: "OFFLINE 1",
      timezone: "WIB",
    },
    {
      code: 60272,
      district: "Genteng",
      regency: "Kota Surabaya",
      province: "Jawa Timur",
      region: "OFFLINE 1",
      timezone: "WIB",
    },
    {
      code: 40123,
      district: "Cibeunying Kaler",
      regency: "Kota Bandung",
      province: "Jawa Barat",
      region: "OFFLINE 2",
      timezone: "WIB",
    },
    {
      code: 40124,
      district: "Coblong",
      regency: "Kota Bandung",
      province: "Jawa Barat",
      region: "OFFLINE 2",
      timezone: "WIB",
    },
    {
      code: 10110,
      district: "Gambir",
      regency: "Kota Jakarta Pusat",
      province: "DKI Jakarta",
      region: "OFFLINE 3",
      timezone: "WIB",
    },
    {
      code: 55281,
      district: "Depok",
      regency: "Kabupaten Sleman",
      province: "DI Yogyakarta",
      region: "OFFLINE 4",
      timezone: "WIB",
    },
    {
      code: 50275,
      district: "Tembalang",
      regency: "Kota Semarang",
      province: "Jawa Tengah",
      region: "OFFLINE 5",
      timezone: "WIB",
    },
    {
      code: 65145,
      district: "Lowokwaru",
      regency: "Kota Malang",
      province: "Jawa Timur",
      region: "OFFLINE 6",
      timezone: "WIB",
    },
    {
      code: 80234,
      district: "Denpasar Selatan",
      regency: "Kota Denpasar",
      province: "Bali",
      region: "ONLINE 1",
      timezone: "WITA",
    },
    {
      code: 90245,
      district: "Tamalanrea",
      regency: "Kota Makassar",
      province: "Sulawesi Selatan",
      region: "ONLINE 2",
      timezone: "WITA",
    },
  ];

  for (const postal of postals) {
    await prisma.postal.upsert({
      where: { code: postal.code },
      update: {
        district: postal.district,
        regency: postal.regency,
        province: postal.province,
        region: postal.region,
        timezone: postal.timezone,
      },
      create: postal,
    });
  }
}

async function seedCounters() {
  const counters = [
    {
      region: "OFFLINE 1",
      regionCode: "01",
      competitionName: "SMA",
      competitionCode: "03",
      lastNumber: 2,
    },
    {
      region: "OFFLINE 2",
      regionCode: "02",
      competitionName: "SMA",
      competitionCode: "03",
      lastNumber: 2,
    },
    {
      region: "OFFLINE 3",
      regionCode: "03",
      competitionName: "SMP",
      competitionCode: "02",
      lastNumber: 1,
    },
    {
      region: "OFFLINE 4",
      regionCode: "04",
      competitionName: "SD",
      competitionCode: "01",
      lastNumber: 1,
    },
    {
      region: "MISSION",
      regionCode: "00",
      competitionName: "MISSION",
      competitionCode: "04",
      lastNumber: 1,
    },
  ];

  for (const counter of counters) {
    await prisma.participantCounterCode.upsert({
      where: {
        regionCode_competitionCode: {
          regionCode: counter.regionCode,
          competitionCode: counter.competitionCode,
        },
      },
      update: {
        region: counter.region,
        competitionName: counter.competitionName,
        lastNumber: counter.lastNumber,
      },
      create: counter,
    });
  }
}

async function seedParticipantsAndTeams(creatorId: number, userId: number) {
  const seeds = [
    {
      name: "Nadia Putri Ramadhani",
      email: "nadia.peserta@omits.id",
      participantNumber: "180203001",
      postal: 40123,
      phone: "081234567801",
      instanceName: "SMAN 1 Bandung",
      instanceAddress: "Jl. Ir. H. Juanda No. 93, Bandung",
      userId,
      detail: {
        guardianPhone: "081234560001",
        studentId: "0081234501",
        studentIdUrl: "https://example.com/cards/nadia.jpg",
        status: "SEMI_FINAL",
        type: Competition.OMITS,
        subType: SubCompetition.SMA,
      },
    },
    {
      name: "Bagas Aditya Pratama",
      email: "bagas.peserta@omits.id",
      participantNumber: "180203002",
      postal: 40124,
      phone: "081234567802",
      instanceName: "SMAN 3 Bandung",
      instanceAddress: "Jl. Belitung No. 8, Bandung",
      userId: null,
      detail: {
        guardianPhone: "081234560002",
        studentId: "0081234502",
        studentIdUrl: "https://example.com/cards/bagas.jpg",
        status: "VERIFIED",
        type: Competition.OMITS,
        subType: SubCompetition.SMA,
      },
    },
    {
      name: "Raka Pratama Wijaya",
      email: "raka.peserta@omits.id",
      participantNumber: "180103001",
      postal: 60111,
      phone: "081234567803",
      instanceName: "SMAN 5 Surabaya",
      instanceAddress: "Jl. Kusuma Bangsa No. 21, Surabaya",
      userId: null,
      detail: {
        guardianPhone: "081234560003",
        studentId: "0081234503",
        studentIdUrl: "https://example.com/cards/raka.jpg",
        status: "SEMI_FINAL",
        type: Competition.OMITS,
        subType: SubCompetition.SMA,
      },
    },
    {
      name: "Salsabila Azzahra",
      email: "salsa.peserta@omits.id",
      participantNumber: "180103002",
      postal: 60272,
      phone: "081234567804",
      instanceName: "MAN 2 Kota Surabaya",
      instanceAddress: "Jl. Wonorejo No. 10, Surabaya",
      userId: null,
      detail: {
        guardianPhone: "081234560004",
        studentId: "0081234504",
        studentIdUrl: "https://example.com/cards/salsa.jpg",
        status: "REGISTERED",
        type: Competition.OMITS,
        subType: SubCompetition.SMA,
      },
    },
    {
      name: "Aulia Rahmawati",
      email: "aulia.peserta@omits.id",
      participantNumber: "180302001",
      postal: 10110,
      phone: "081234567805",
      instanceName: "SMPN 1 Jakarta",
      instanceAddress: "Jl. Cikini Raya No. 87, Jakarta Pusat",
      userId: null,
      detail: {
        guardianPhone: "081234560005",
        studentId: "0091234505",
        studentIdUrl: "https://example.com/cards/aulia.jpg",
        status: "PENDING",
        type: Competition.OMITS,
        subType: SubCompetition.SMP,
      },
    },
    {
      name: "Dimas Arya Nugraha",
      email: "dimas.peserta@omits.id",
      participantNumber: "180401001",
      postal: 55281,
      phone: "081234567806",
      instanceName: "SD Muhammadiyah Condongcatur",
      instanceAddress: "Jl. Ringroad Utara, Sleman",
      userId: null,
      detail: {
        guardianPhone: "081234560006",
        studentId: "0101234506",
        studentIdUrl: "https://example.com/cards/dimas.jpg",
        status: "SEMI_FINAL",
        type: Competition.OMITS,
        subType: SubCompetition.SD,
      },
    },
    {
      name: "Fajar Ramadhan",
      email: "fajar.mission@omits.id",
      participantNumber: "180004001",
      postal: 60111,
      phone: "081234567807",
      instanceName: "Institut Teknologi Sepuluh Nopember",
      instanceAddress: "Jl. Teknik Kimia, Keputih, Sukolilo, Surabaya",
      userId: null,
      detail: {
        guardianPhone: "",
        studentId: "5002221001",
        studentIdUrl: "https://example.com/cards/fajar.jpg",
        status: "SEMI_FINAL",
        type: Competition.MISSION,
        subType: SubCompetition.MISSION,
      },
    },
    {
      name: "Citra Kusuma Dewi",
      email: "citra.mission@omits.id",
      participantNumber: "180004001",
      postal: 60111,
      phone: "081234567808",
      instanceName: "Institut Teknologi Sepuluh Nopember",
      instanceAddress: "Jl. Teknik Kimia, Keputih, Sukolilo, Surabaya",
      userId: null,
      detail: {
        guardianPhone: "",
        studentId: "5002221002",
        studentIdUrl: "https://example.com/cards/citra.jpg",
        status: "SEMI_FINAL",
        type: Competition.MISSION,
        subType: SubCompetition.MISSION,
      },
    },
  ];

  const createdParticipants = [];

  for (const item of seeds) {
    const participant = await prisma.participant.upsert({
      where: { email: item.email },
      update: {
        name: item.name,
        participantNumber: item.participantNumber,
        postal: item.postal,
        phone: item.phone,
        instanceName: item.instanceName,
        instanceAddress: item.instanceAddress,
        userId: item.userId,
      },
      create: {
        name: item.name,
        userId: item.userId,
        creatorId,
        participantNumber: item.participantNumber,
        email: item.email,
        postal: item.postal,
        isOmitsClass: false,
        phone: item.phone,
        instanceName: item.instanceName,
        instanceAddress: item.instanceAddress,
      },
    });

    await prisma.detail.upsert({
      where: { participantId: participant.id },
      update: {
        guardianPhone: item.detail.guardianPhone || null,
        studentId: item.detail.studentId,
        studentIdUrl: item.detail.studentIdUrl,
        status: item.detail.status,
        type: item.detail.type,
        subType: item.detail.subType,
      },
      create: {
        participantId: participant.id,
        guardianPhone: item.detail.guardianPhone || null,
        studentId: item.detail.studentId,
        studentIdUrl: item.detail.studentIdUrl,
        status: item.detail.status,
        type: item.detail.type,
        subType: item.detail.subType,
      },
    });

    createdParticipants.push({
      participant,
      detail: item.detail,
    });
  }

  // Link MISSION leader & member team
  const missionLeader = createdParticipants.find(
    (p) => p.participant.email === "fajar.mission@omits.id",
  )?.participant;
  const missionMember = createdParticipants.find(
    (p) => p.participant.email === "citra.mission@omits.id",
  )?.participant;

  if (missionLeader && missionMember) {
    const existingTeam = await prisma.team.findFirst({
      where: {
        leaderId: missionLeader.id,
        memberId: missionMember.id,
        deletedAt: null,
      },
    });
    if (!existingTeam) {
      await prisma.team.create({
        data: {
          leaderId: missionLeader.id,
          memberId: missionMember.id,
        },
      });
    }
  }

  return createdParticipants;
}

async function seedOrders(
  creatorId: number,
  participants: Awaited<ReturnType<typeof seedParticipantsAndTeams>>,
) {
  const nadia = participants.find(
    (p) => p.participant.email === "nadia.peserta@omits.id",
  );
  const fajar = participants.find(
    (p) => p.participant.email === "fajar.mission@omits.id",
  );
  const citra = participants.find(
    (p) => p.participant.email === "citra.mission@omits.id",
  );

  if (nadia) {
    const invoice = "INV-20261206-SEED01";
    const existingOrder = await prisma.order.findUnique({
      where: { invoiceNumber: invoice },
    });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          invoiceNumber: invoice,
          creatorId,
          redirectUrl:
            "https://app.sandbox.midtrans.com/snap/v2/vtweb/dummy-snap-seed-01",
          orderDetails: {
            create: {
              participantId: nadia.participant.id,
              participantName: nadia.participant.name,
              participantStudentId: nadia.detail.studentId,
              competitionType: Competition.OMITS,
              competitionSubType: SubCompetition.SMA,
            },
          },
          paymentHistories: {
            create: {
              paymentMethod: "VA",
              tax: 0,
              discount: 0,
              taxAmount: 4400,
              totalAmount: 89400,
              payedAmount: 89400,
              discountAmount: 0,
              status: PaymentStatus.SUCCESS,
              payedAt: new Date("2026-10-15T08:30:00.000Z"),
            },
          },
        },
      });
    }
  }

  if (fajar && citra) {
    const invoice = "INV-20261206-SEED02";
    const existingOrder = await prisma.order.findUnique({
      where: { invoiceNumber: invoice },
    });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          invoiceNumber: invoice,
          creatorId,
          redirectUrl:
            "https://app.sandbox.midtrans.com/snap/v2/vtweb/dummy-snap-seed-02",
          orderDetails: {
            create: [
              {
                participantId: fajar.participant.id,
                participantName: fajar.participant.name,
                participantStudentId: fajar.detail.studentId,
                competitionType: Competition.MISSION,
                competitionSubType: SubCompetition.MISSION,
              },
              {
                participantId: citra.participant.id,
                participantName: citra.participant.name,
                participantStudentId: citra.detail.studentId,
                competitionType: Competition.MISSION,
                competitionSubType: SubCompetition.MISSION,
              },
            ],
          },
          paymentHistories: {
            create: {
              paymentMethod: "QRIS",
              tax: 0.02,
              discount: 0,
              taxAmount: 3000,
              totalAmount: 153000,
              payedAmount: 153000,
              discountAmount: 0,
              status: PaymentStatus.SUCCESS,
              payedAt: new Date("2026-10-16T10:15:00.000Z"),
            },
          },
        },
      });
    }
  }
}

async function seedShortlinks() {
  const shortlinks = [
    {
      name: "Pengumuman Semi Final OMITS 19th",
      shortenLink: "pengumuman",
      originalLink: "/pengumuman",
    },
    {
      name: "OMITS 19th Official",
      shortenLink: "omits-19th",
      originalLink: "/pengumuman",
    },
    {
      name: "Pendaftaran OMITS",
      shortenLink: "omits",
      originalLink: "/competition/omits/registration",
    },
    {
      name: "Pendaftaran MISSION",
      shortenLink: "mission",
      originalLink: "/competition/mission/registration",
    },
    {
      name: "Dashboard Registrasi Penyisihan",
      shortenLink: "registrasi",
      originalLink: "/registrasi-penyisihan",
    },
  ];

  for (const link of shortlinks) {
    await prisma.shortlink.upsert({
      where: { shortenLink: link.shortenLink },
      update: {
        name: link.name,
        originalLink: link.originalLink,
      },
      create: link,
    });
  }
}

async function main() {
  const { admin, user } = await seedUsers();
  await seedPostals();
  await seedCounters();
  const participants = await seedParticipantsAndTeams(admin.id, user.id);
  await seedOrders(admin.id, participants);
  await seedShortlinks();
}

main()
  .then(async () => {
    console.log("🌱 Database seeded successfully");
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
