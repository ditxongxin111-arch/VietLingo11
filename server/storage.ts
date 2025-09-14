import { type User, type InsertUser, type ScriptAnalysis, type InsertScriptAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Script analysis methods
  saveScriptAnalysis(analysis: InsertScriptAnalysis): Promise<ScriptAnalysis>;
  getScriptAnalysis(id: string): Promise<ScriptAnalysis | undefined>;
  getRecentAnalyses(limit?: number): Promise<ScriptAnalysis[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private scriptAnalyses: Map<string, ScriptAnalysis>;

  constructor() {
    this.users = new Map();
    this.scriptAnalyses = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Script analysis methods
  async saveScriptAnalysis(analysis: InsertScriptAnalysis): Promise<ScriptAnalysis> {
    const id = randomUUID();
    const scriptAnalysis: ScriptAnalysis = {
      filename: analysis.filename,
      content: analysis.content,
      issues: analysis.issues as any[] || [],
      totalIssues: analysis.totalIssues || 0,
      errors: analysis.errors || 0,
      warnings: analysis.warnings || 0,
      suggestions: analysis.suggestions || 0,
      id,
      createdAt: new Date(),
    };
    this.scriptAnalyses.set(id, scriptAnalysis);
    return scriptAnalysis;
  }

  async getScriptAnalysis(id: string): Promise<ScriptAnalysis | undefined> {
    return this.scriptAnalyses.get(id);
  }

  async getRecentAnalyses(limit: number = 10): Promise<ScriptAnalysis[]> {
    return Array.from(this.scriptAnalyses.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
