import { NextApiRequest, NextApiResponse } from "next";
import { NutritionalGoalType } from "@/types/NutritionalGoalType";

/**
 * API endpoint for listing all nutritional goals
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of nutritional goals
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    nutritional_goals?: NutritionalGoalType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const nutritionalGoals = Object.values(NutritionalGoalType);
  return res.status(200).json({
    message: "Success",
    nutritional_goals: nutritionalGoals,
  });
}
