import express from "express";

import { searchDocuments } from "../services/query.service";

const router = express.Router();

router.post("/:tenantId/search", async (req, res) => {
  try {
    const { query } = req.body;

    const results = await searchDocuments(
      req.params.tenantId,
      query
    );

    res.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
});

export default router;
