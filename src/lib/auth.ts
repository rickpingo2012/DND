import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "../lib/prisma";

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: [
    "https://damp-crematorium-7vqvp6qw9vggfrgxq.github.dev/",
    "https://localhost:3000",
    "https://dnd-9y7fveo1w-rickpingo2012.vercel.app/",
  ],
});
