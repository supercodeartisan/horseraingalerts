import "dotenv/config";

export const config = {
  port: parseInt(process.env.PORT ?? "4000", 10),
  databasePath: process.env.DATABASE_PATH ?? "./data/horse-racing.db",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
  racingApiUsername: process.env.RACING_API_USERNAME ?? "",
  racingApiPassword: process.env.RACING_API_PASSWORD ?? "",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
};
