import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSmartAccountSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all smart accounts
  app.get("/api/smart-accounts", async (req, res) => {
    try {
      const accounts = await storage.getAllSmartAccounts();
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ 
        error: "Failed to fetch smart accounts",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get smart account by ID
  app.get("/api/smart-accounts/:id", async (req, res) => {
    try {
      const account = await storage.getSmartAccount(req.params.id);
      if (!account) {
        return res.status(404).json({ error: "Smart account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ 
        error: "Failed to fetch smart account",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get smart account by signer address
  app.get("/api/smart-accounts/by-signer/:address", async (req, res) => {
    try {
      const account = await storage.getSmartAccountBySigner(req.params.address);
      if (!account) {
        return res.status(404).json({ error: "Smart account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ 
        error: "Failed to fetch smart account",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Create smart account
  app.post("/api/smart-accounts", async (req, res) => {
    try {
      const validatedData = insertSmartAccountSchema.parse(req.body);
      const account = await storage.createSmartAccount(validatedData);
      res.status(201).json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation error",
          details: error.errors 
        });
      }
      res.status(500).json({ 
        error: "Failed to create smart account",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Update smart account
  app.patch("/api/smart-accounts/:id", async (req, res) => {
    try {
      const updates = req.body;
      const account = await storage.updateSmartAccount(req.params.id, updates);
      if (!account) {
        return res.status(404).json({ error: "Smart account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ 
        error: "Failed to update smart account",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
