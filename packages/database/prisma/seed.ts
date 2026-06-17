import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      role: UserRole.admin,
      ageGatePassed: true,
      birthdateVerified: true,
      wallet: { create: { balanceCoin: 0 } }
    }
  });

  const guest = await prisma.user.upsert({
    where: { email: "guest@example.com" },
    update: {},
    create: {
      email: "guest@example.com",
      role: UserRole.guest,
      ageGatePassed: true,
      birthdateVerified: true,
      wallet: { create: { balanceCoin: 600 } },
      profile: {
        create: {
          nickname: "보현왕자",
          regionCity: "서울",
          mbti: "ENTJ",
          dateStyles: ["미식", "영화", "전시회"],
          reviewStatus: "approved"
        }
      }
    }
  });

  const host = await prisma.user.upsert({
    where: { email: "host@example.com" },
    update: {},
    create: {
      email: "host@example.com",
      role: UserRole.host,
      ageGatePassed: true,
      birthdateVerified: true,
      wallet: { create: { balanceCoin: 0 } },
      profile: {
        create: {
          nickname: "하린",
          regionCity: "서울",
          mbti: "ENFP",
          nationalityType: "korean",
          languages: ["한국어", "영어"],
          faceVisibility: "public",
          hourlyRateCoin: 100,
          matchRequestFeeCoin: 3,
          reviewStatus: "approved",
          tags: {
            create: [
              { category: "personality", value: "상냥한" },
              { category: "style", value: "세련된" },
              { category: "activity", value: "전시회" }
            ]
          },
          photos: {
            create: [
              {
                imageUrl:
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
                reviewStatus: "approved",
                faceVisibility: "public"
              }
            ]
          }
        }
      }
    }
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: admin.id,
      action: "seed_public_mvp",
      targetType: "project",
      targetId: guest.id,
      afterJson: { hostId: host.id }
    }
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });

