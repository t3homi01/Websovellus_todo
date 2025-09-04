import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import todoRouter from "./routes/todoRouter.js";
import userRouter from "./routes/userRouter.js";
import { pool } from "./helper/db.js";
import { ApiError } from "./helper/ApiError.js";

dotenv.config();

const port = process.env.PORT || 3001;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.set("db", pool);

app.get("/", (req, res) => {
  res.json({ message: "API running" });
});

app.use("/tasks", todoRouter);
app.use("/user", userRouter);

app.use((req, res, next) => {
  next(new ApiError("Not Found", 404));
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error",
  });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

export default app;
