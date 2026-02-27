import { NextApiRequest, NextApiResponse } from "next";
import { CalorieCalculationType } from "@/types/CalorieCalculationType";

/**
 * API endpoint for listing all calorie calculation types
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of calorie calculation types
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    calorie_calculation_types?: CalorieCalculationType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const calorieCalculationTypes = Object.values(CalorieCalculationType);
  return res.status(200).json({
    message: "Success",
    calorie_calculation_types: calorieCalculationTypes,
  });
}
