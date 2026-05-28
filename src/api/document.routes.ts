import express from "express";

import upload from "../middleware/upload.middleware";
import { processDocument } from "../services/document.service";

const router = express.Router();

router.post(
  "/:tenantId/documents",
  upload.single("document"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      const result = await processDocument(
        req.params.tenantId,
        req.file.path,
        req.file.filename
      );

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to process document",
      });
    }
  }
);

export default router;
