import fs from "fs";
import path from "path";
import { NextApiRequest, NextApiResponse } from "next";
import { WorkoutType } from "@/types/WorkoutType";
import { AllResponse } from "@/interfaces/AllResponse";
import { FitnessGoalType } from "@/types/FitnessGoalType";
import { MuscleGroupType } from "@/types/MuscleGroupType";
import { FoodAllergyType } from "@/types/FoodAllergyType";
import { ActivityLevelType } from "@/types/ActivityLevelType";
import { NutritionalGoalType } from "@/types/NutritionalGoalType";
import { OrderExercisesByType } from "@/types/OrderExercisesByType";
import { MealTimePreferenceType } from "@/types/MealTimePreferenceType";
import { CalorieCalculationType } from "@/types/CalorieCalculationType";

/**
 * API handler for retrieving all available data types used in application.
 * Returns workout types, equipment data, muscle groups, fitness goals, and order by types.
 *
 * @param {NextApiRequest} req - Incoming API request object
 * @param {NextApiResponse<{message: string; details?: string; all_response?: AllResponse}>} res - API response object
 * @returns {Promise<void>} Promise that resolves when response is sent
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    all_response?: AllResponse;
  }>,
): Promise<void> {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const filePath = path.join(
      process.cwd(),
      "src",
      "data",
      "workout",
      "workout_type_equipment.json",
    );
    const fileContent = fs.readFileSync(filePath, "utf8");
    const equipmentData = JSON.parse(fileContent);

    const allResponse: AllResponse = {
      activity_levels: Object.values(ActivityLevelType),
      calorie_calculation_types: Object.values(CalorieCalculationType),
      fitness_goals: Object.values(FitnessGoalType),
      food_allergy_types: Object.values(FoodAllergyType),
      meal_time_preferences: Object.values(MealTimePreferenceType),
      muscle_groups: Object.values(MuscleGroupType),
      nutritional_goals: Object.values(NutritionalGoalType),
      order_by_types: Object.values(OrderExercisesByType),
      workout_types: Object.values(WorkoutType),
      equipment: equipmentData,
    };

    return res.status(200).json({
      message: "Success",
      all_response: allResponse,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      details:
        error instanceof Error ? error.message : "Unknown error occurred",
    });
  }
}
