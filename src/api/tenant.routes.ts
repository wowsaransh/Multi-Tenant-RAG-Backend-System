import express from "express";
import { createTenant, getTenantById } from "../services/tenant.service";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { name } = req.body;

    const tenant = await createTenant(name);

    res.status(201).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create tenant",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const tenant = await getTenantById(req.params.id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    res.json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch tenant",
    });
  }
});

export default router;
