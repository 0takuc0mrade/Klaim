import express from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeDocuments } from "./analysis.js";

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 4 },
  fileFilter: (_request, file, callback) => {
    const accepted =
      file.mimetype === "application/pdf" ||
      file.mimetype.startsWith("image/");
    if (accepted) {
      callback(null, true);
      return;
    }
    callback(new Error("Only PDF and image files are accepted"));
  },
});
const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(root, "../public");
const dataDir = path.resolve(process.env.KLAIM_DATA_DIR ?? ".data");

app.use(express.static(publicDir));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    runtime: process.env.KLAIM_RUNTIME ?? "qvac",
    cloudDependencies: 0,
  });
});

app.post(
  "/api/analyze",
  upload.array("documents", 4),
  async (request, response, next) => {
    try {
      const files = (request.files ?? []) as Express.Multer.File[];
      if (files.length === 0 && process.env.KLAIM_RUNTIME !== "fixture") {
        response.status(400).json({ error: "Upload at least one PDF or image" });
        return;
      }
      const result = await analyzeDocuments(files, dataDir);
      response.json(result);
    } catch (error) {
      next(error);
    }
  },
);

app.use(
  (
    error: Error,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(error);
    if (error.name === "EvidenceExtractionError") {
      response.status(422).json({
        error: error.message,
        details: (error as any).firstErrors || (error as any).repairedErrors
      });
      return;
    }
    response.status(500).json({ error: error.message });
  },
);

const port = Number(process.env.PORT ?? 4173);
app.listen(port, () => {
  console.log(`Klaim is running at http://localhost:${port}`);
});
