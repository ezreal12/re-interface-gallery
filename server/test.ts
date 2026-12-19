import { prisma } from "./db.ts";

async function main() {
  const components = await prisma.component.findMany();
  console.log(components);
}

main();
