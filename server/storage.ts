import { db } from "./db";
import { matrixAnalyses, type InsertMatrixAnalysis, type MatrixAnalysis } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  createMatrixAnalysis(analysis: InsertMatrixAnalysis): Promise<MatrixAnalysis>;
  getMatrixAnalyses(): Promise<MatrixAnalysis[]>;
}

export class DatabaseStorage implements IStorage {
  async createMatrixAnalysis(analysis: InsertMatrixAnalysis): Promise<MatrixAnalysis> {
    const [created] = await db.insert(matrixAnalyses).values(analysis).returning();
    return created;
  }

  async getMatrixAnalyses(): Promise<MatrixAnalysis[]> {
    return await db.select().from(matrixAnalyses).orderBy(desc(matrixAnalyses.createdAt));
  }
}

export const storage = new DatabaseStorage();
