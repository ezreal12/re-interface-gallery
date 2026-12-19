// prisma.config.ts
import { defineConfig } from "@prisma/config";

export default defineConfig({
  datasource: {
    // Prisma 7.x 는 url 을 여기에 넣어야 함
    url: "file:./dev.db",
  },
});