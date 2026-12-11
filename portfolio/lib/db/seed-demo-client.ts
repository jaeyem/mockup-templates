/**
 * Fills one client's dashboard with a sample project, so the workspace can be checked locally and in tests.
 * Creates the client (verified, with the given password) if the email is new. Running it again for the same
 * email adds nothing.
 *
 * It refuses to run against a real database unless ALLOW_DEMO_SEED=1 is set, because it writes sample
 * invoices and messages.
 *
 *   npx tsx lib/db/seed-demo-client.ts client@example.com "A-long-password-1"
 */
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { connect } from "./connect";
import {
  account,
  carePlans,
  clientProjects,
  invoices,
  messages,
  notifications,
  pricingPackages,
  projectFiles,
  projectMilestones,
  revisionRequests,
  user,
} from "./schema";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const day = 24 * 60 * 60 * 1000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);
const at = (offsetDays: number, hour = 10) => {
  const d = new Date(Date.now() + offsetDays * day);
  d.setUTCHours(hour, 0, 0, 0);
  return d;
};

async function main() {
  const [email, password] = process.argv.slice(2);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  if (!url.startsWith("pglite:") && process.env.ALLOW_DEMO_SEED !== "1") {
    throw new Error("This writes sample data. Run it against a local database, or set ALLOW_DEMO_SEED=1.");
  }
  if (!email) throw new Error('Usage: npx tsx lib/db/seed-demo-client.ts client@example.com "password"');

  const db = await connect(url);
  const address = email.trim().toLowerCase();
  let [client] = await db.select().from(user).where(eq(user.email, address));
  if (!client) {
    if (!password || password.length < 8) throw new Error("Give a password of at least 8 characters for a new client.");
    const id = randomUUID();
    [client] = await db
      .insert(user)
      .values({
        id,
        name: "Sam Rivera",
        email: address,
        emailVerified: true,
        role: "client",
        businessName: "Example Bakery",
      })
      .returning();
    await db.insert(account).values({
      id: randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(password),
    });
    console.log(`Created client ${address}.`);
  }
  if (client.role !== "client") throw new Error("That account isn't a client.");

  const existing = await db
    .select({ id: clientProjects.id })
    .from(clientProjects)
    .where(eq(clientProjects.clientId, client.id));
  if (existing.length) {
    console.log(`${address} already has a project (id ${existing[0].id}). Nothing added.`);
    process.exit(0);
  }

  const [pkg] = await db.select({ id: pricingPackages.id }).from(pricingPackages).limit(1);
  const [project] = await db
    .insert(clientProjects)
    .values({
      clientId: client.id,
      title: `${client.businessName ?? client.name} website`,
      packageId: pkg?.id ?? null,
      status: "build",
      progress: 62,
      stagingUrl: "https://staging.example.com",
      startDate: iso(-24),
      estLaunchDate: iso(16),
      revisionRounds: 2,
    })
    .returning();

  await db.insert(projectMilestones).values([
    { projectId: project.id, stage: "discover", dueDate: iso(-20), completedAt: at(-19) },
    { projectId: project.id, stage: "design", dueDate: iso(-8), completedAt: at(-7) },
    { projectId: project.id, stage: "build", dueDate: iso(6) },
    { projectId: project.id, stage: "launch", dueDate: iso(16) },
    { projectId: project.id, stage: "live", dueDate: iso(18) },
  ]);

  await db.insert(projectFiles).values({
    clientId: client.id,
    projectId: project.id,
    kind: "deliverable",
    name: "Homepage design (Figma)",
    url: "https://www.figma.com/",
    contentType: "text/uri-list",
  });

  await db.insert(messages).values([
    {
      projectId: project.id,
      fromTeam: true,
      body: "Welcome aboard. The staging link is live: every change we make shows up there within a few minutes.",
      createdAt: at(-6, 9),
      readAt: at(-6, 11),
    },
    {
      projectId: project.id,
      senderId: client.id,
      body: "Looks great so far. Could the opening hours sit higher on the homepage?",
      createdAt: at(-5, 14),
      readAt: at(-5, 15),
    },
    {
      projectId: project.id,
      fromTeam: true,
      body: "Done, they're now right under the header. Have a look on staging and tell us what you think.",
      createdAt: at(-1, 16),
    },
  ]);

  await db.insert(revisionRequests).values({
    clientId: client.id,
    projectId: project.id,
    kind: "revision",
    description: "Move the opening hours above the fold and make the phone number tappable.",
    status: "done",
    createdAt: at(-5, 14),
    updatedAt: at(-1, 16),
  });

  const billed = { billedName: client.name, billedEmail: client.email, billedBusiness: client.businessName };
  const year = new Date().getUTCFullYear();
  await db.insert(invoices).values([
    {
      clientId: client.id,
      projectId: project.id,
      number: `SV-${year}-D${project.id}A`,
      ...billed,
      items: [{ description: "Website build, deposit (50%)", amountCents: 120000 }],
      amountCents: 120000,
      status: "paid",
      issuedAt: iso(-24),
      dueDate: iso(-10),
      paidAt: at(-20),
    },
    {
      clientId: client.id,
      projectId: project.id,
      number: `SV-${year}-D${project.id}B`,
      ...billed,
      items: [{ description: "Website build, balance on launch (50%)", amountCents: 120000 }],
      amountCents: 120000,
      status: "due",
      issuedAt: iso(-2),
      dueDate: iso(12),
    },
  ]);

  await db.insert(carePlans).values({ clientId: client.id, isActive: false }).onConflictDoNothing();

  await db.insert(notifications).values([
    {
      userId: client.id,
      type: "message",
      title: "New message from StudioVertix",
      body: "Done, they're now right under the header.",
      href: `/dashboard/messages/${project.id}`,
      createdAt: at(-1, 16),
    },
    {
      userId: client.id,
      type: "milestone",
      title: "Design is complete",
      body: "Your project moved to Build.",
      href: `/dashboard/projects/${project.id}`,
      createdAt: at(-7),
      readAt: at(-7, 12),
    },
  ]);

  console.log(`Added a sample project (id ${project.id}) for ${address}.`);
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
