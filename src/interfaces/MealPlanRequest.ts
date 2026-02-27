import { FoodAllergyType } from "@/types/FoodAllergyType";
import { ActivityLevelType } from "@/types/ActivityLevelType";
import { NutritionalGoalType } from "@/types/NutritionalGoalType";
import { CaloricRequirementRequest } from "./CaloricRequirementRequest";
import { CustomCaloricRequirements } from "./CustomCaloricRequirements";
import { CustomMacronutrientRatios } from "./CustomMacronutrientRatios";
import { MealTimePreferenceType } from "@/types/MealTimePreferenceType";

/**
 * Represents generated meal request object
 */
export interface MealPlanRequest {
  user_email: string;
  user_password: string;

  meals_per_day: number;
  meals_for_days: number;
  activity_level: ActivityLevelType;
  nutritional_goal: NutritionalGoalType;
  dietary_restrictions: FoodAllergyType[];
  meal_time_preference: MealTimePreferenceType;

  // option 1: calculate caloric requirements
  caloric_requirement_request?: CaloricRequirementRequest;

  // option 2: use custom caloric requirements
  custom_caloric_requirements?: CustomCaloricRequirements;

  // option 3: use custom macronutrient ratios
  custom_macronutrient_ratios?: CustomMacronutrientRatios;
}
