import { NextApiRequest, NextApiResponse } from "next";
import { MealTimePreferenceType } from "@/types/MealTimePreferenceType";

/**
 * API endpoint for listing all meal time preferences
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of meal time preferences
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    meal_time_preferences?: MealTimePreferenceType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const mealTimePreferences = Object.values(MealTimePreferenceType);
  return res.status(200).json({
    message: "Success",
    meal_time_preferences: mealTimePreferences,
  });
}
