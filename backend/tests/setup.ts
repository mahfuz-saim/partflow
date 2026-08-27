import { execSync } from "node:child_process";
import { beforeAll, beforeEach, afterAll } from "vitest";
import prisma from "../src/prisma";
import { seedDemo } from "../src/seed";

process.env.DATABASE_URL = "file:./test.db";

beforeAll(() => {
  // Apply schema to test db (force reset)
  try {
    execSync(
      "npx prisma db push --skip-generate --force-reset --accept-data-loss",
      {
        env: { ...process.env, DATABASE_URL: "file:./test.db" },
        stdio: "ignore"
      }
    );
  } catch (e) {
    console.error("db push failed", e);
  }
});

beforeEach(async () => {
  await seedDemo(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});
