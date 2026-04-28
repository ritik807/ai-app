import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { authMiddleware } from "./middlewares/authMiddleware";
import { connectToDatabase } from "@workspace/db";

const app: Express = express();

// Connect to MongoDB on app initialization
connectToDatabase()
  .then(() => {
    logger.info("Connected to MongoDB");
  })
  .catch((err) => {
    logger.error({ err }, "Failed to connect to MongoDB");
  });

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
// `credentials: true` + `origin: true` is required so the web app can send
// the session cookie cross-origin through the Replit proxy.
app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// authMiddleware runs on every request: if a valid session cookie/token is
// present, it loads the user onto req.user and patches req.isAuthenticated().
app.use(authMiddleware);

app.use("/api", router);

export default app;
