import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import tenantRoutes from "./api/tenant.routes";
import queryRoutes from "./api/query.routes";
import documentRoutes from "./api/document.routes";
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
  });
});

app.use ("/tenant", tenantRoutes);
app.use("/tenant", documentRoutes);
app.use("/query", queryRoutes);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
