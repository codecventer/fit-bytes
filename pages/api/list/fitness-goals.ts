import { NextApiRequest, NextApiResponse } from "next";
import { FitnessGoalType } from "@/types/FitnessGoalType";

/**
 * API endpoint for listing all fitness goals
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of fitness goals
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    fitness_goals?: FitnessGoalType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const fitnessGoals = Object.values(FitnessGoalType);
  return res.status(200).json({
    message: "Success",
    fitness_goals: fitnessGoals,
  });
}
