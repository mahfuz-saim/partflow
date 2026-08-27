import "dotenv/config";
import createApp from "./app";
import prisma from "./prisma";
import { seedDemo } from "./seed";

const PORT = Number(process.env.PORT ?? 8000);

async function ensureSeed() {
  const techCount = await prisma.technician.count();
  if (techCount === 0) {
    console.log("Seeding demo data...");
    await seedDemo(prisma);
    console.log("Seeded.");
  }
}

async function start() {
  await ensureSeed();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`PartFlow API listening on http://127.0.0.1:${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
