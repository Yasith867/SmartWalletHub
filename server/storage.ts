import { type SmartAccount, type InsertSmartAccount } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getSmartAccount(id: string): Promise<SmartAccount | undefined>;
  getSmartAccountBySigner(signerAddress: string): Promise<SmartAccount | undefined>;
  getSmartAccountByAddress(smartAccountAddress: string): Promise<SmartAccount | undefined>;
  createSmartAccount(account: InsertSmartAccount): Promise<SmartAccount>;
  updateSmartAccount(id: string, updates: Partial<SmartAccount>): Promise<SmartAccount | undefined>;
  getAllSmartAccounts(): Promise<SmartAccount[]>;
}

export class MemStorage implements IStorage {
  private smartAccounts: Map<string, SmartAccount>;

  constructor() {
    this.smartAccounts = new Map();
  }

  async getSmartAccount(id: string): Promise<SmartAccount | undefined> {
    return this.smartAccounts.get(id);
  }

  async getSmartAccountBySigner(signerAddress: string): Promise<SmartAccount | undefined> {
    return Array.from(this.smartAccounts.values()).find(
      (account) => account.signerAddress.toLowerCase() === signerAddress.toLowerCase()
    );
  }

  async getSmartAccountByAddress(smartAccountAddress: string): Promise<SmartAccount | undefined> {
    return Array.from(this.smartAccounts.values()).find(
      (account) => account.smartAccountAddress?.toLowerCase() === smartAccountAddress.toLowerCase()
    );
  }

  async createSmartAccount(insertAccount: InsertSmartAccount): Promise<SmartAccount> {
    const id = randomUUID();
    const account: SmartAccount = { ...insertAccount, id };
    this.smartAccounts.set(id, account);
    return account;
  }

  async updateSmartAccount(id: string, updates: Partial<SmartAccount>): Promise<SmartAccount | undefined> {
    const account = this.smartAccounts.get(id);
    if (!account) return undefined;
    
    const updatedAccount = { ...account, ...updates };
    this.smartAccounts.set(id, updatedAccount);
    return updatedAccount;
  }

  async getAllSmartAccounts(): Promise<SmartAccount[]> {
    return Array.from(this.smartAccounts.values());
  }
}

export const storage = new MemStorage();
