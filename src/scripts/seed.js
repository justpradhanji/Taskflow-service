require("dotenv").config();
const bcrypt = require("bcrypt");
const { AppDataSource } = require("../config/data-source");

async function seed() {
  console.log("Initializing data source for seeding...");
  await AppDataSource.initialize();
  console.log("Data source initialized.");

  const orgRepo = AppDataSource.getRepository("Organization");
  const userRepo = AppDataSource.getRepository("User");
  const memberRepo = AppDataSource.getRepository("OrgMember");

  // 1. Seed Organizations
  const orgsToSeed = [{ name: "Acme Corp" }, { name: "Stark Tech" }];

  const orgMap = {};
  for (const o of orgsToSeed) {
    let org = await orgRepo.findOneBy({ name: o.name });
    if (!org) {
      org = orgRepo.create(o);
      org = await orgRepo.save(org);
      console.log(`Created Organization: ${org.name} (${org.id})`);
    } else {
      console.log(`Organization already exists: ${org.name} (${org.id})`);
    }
    orgMap[o.name] = org;
  }

  // 2. Seed Users
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const usersToSeed = [
    {
      name: "Alice Admin",
      email: "alice@acme.com",
      orgName: "Acme Corp",
      role: "org_admin",
    },
    {
      name: "Bob Member",
      email: "bob@acme.com",
      orgName: "Acme Corp",
      role: "member",
    },
    {
      name: "Charlie Admin",
      email: "charlie@stark.com",
      orgName: "Stark Tech",
      role: "org_admin",
    },
    {
      name: "David Member",
      email: "david@stark.com",
      orgName: "Stark Tech",
      role: "member",
    },
    {
      name: "Eve FreeUser",
      email: "eve@example.com",
      orgName: null,
      role: null,
    },
  ];

  for (const u of usersToSeed) {
    let user = await userRepo.findOneBy({ email: u.email });
    if (!user) {
      user = userRepo.create({
        name: u.name,
        email: u.email,
        password_hash: passwordHash,
      });
      user = await userRepo.save(user);
      console.log(`Created User: ${user.name} (${user.email})`);
    } else {
      console.log(`User already exists: ${user.name} (${user.email})`);
    }

    if (u.orgName) {
      const targetOrg = orgMap[u.orgName];
      let member = await memberRepo.findOneBy({
        org_id: targetOrg.id,
        user_id: user.id,
      });
      if (!member) {
        member = memberRepo.create({
          org_id: targetOrg.id,
          user_id: user.id,
          role: u.role,
        });
        await memberRepo.save(member);
        console.log(`Linked ${user.name} to ${targetOrg.name} as ${u.role}`);
      } else {
        console.log(`${user.name} is already a member of ${targetOrg.name}`);
      }
    }
  }

  console.log("Seeding completed successfully.");
  await AppDataSource.destroy();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
