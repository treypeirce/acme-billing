export const config = {
  port: Number(process.env.PORT ?? 8081),
  jwtSecret: process.env.JWT_SECRET ?? "dev-only-change-me",
  tokenTtl: "30m",
} as const;
