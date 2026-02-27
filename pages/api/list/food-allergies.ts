import { NextApiRequest, NextApiResponse } from "next";
import { FoodAllergyType } from "@/types/FoodAllergyType";

/**
 * API endpoint for listing all food allergy types
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of food allergy types
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    food_allergy_types?: FoodAllergyType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const foodAllergyTypes = Object.values(FoodAllergyType);
  return res.status(200).json({
    message: "Success",
    food_allergy_types: foodAllergyTypes,
  });
}
