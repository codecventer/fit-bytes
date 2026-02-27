import { ActivityLevelType } from "@/types/ActivityLevelType";
import { NutritionalGoalType } from "@/types/NutritionalGoalType";
import { CaloricRequirementRequest } from "@/interfaces/CaloricRequirementRequest";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevelType, number> = {
  [ActivityLevelType.NONE]: 1.2,
  [ActivityLevelType.SEDENTARY]: 1.2,
  [ActivityLevelType.LIGHTLY_ACTIVE]: 1.375,
  [ActivityLevelType.MODERATELY_ACTIVE]: 1.55,
  [ActivityLevelType.VERY_ACTIVE]: 1.725,
};

const GOAL_ADJUSTMENTS = {
  [NutritionalGoalType.MAINTENANCE]: 0,
  [NutritionalGoalType.FAT_LOSS]: -500, // 500 calorie deficit for fat loss
  [NutritionalGoalType.MUSCLE_GAIN]: 300, // 300 calorie surplus for muscle gain
  [NutritionalGoalType.WEIGHT_GAIN]: 500, // 500 calorie surplus for weight gain
  [NutritionalGoalType.BALANCED_DIET]: 0,
  [NutritionalGoalType.IMPROVED_DIGESTION]: 0,
  [NutritionalGoalType.NONE]: 0,
};

/**
 * Calculates both daily caloric requirements and recommended macronutrient/micronutrient targets.
 *
 * @param nutritionalGoal - User's nutritional goal (maintenance, fat loss, muscle gain, etc.)
 * @param activityLevel - User's physical activity level (sedentary, lightly active, etc.)
 * @param input - CaloricRequirementRequest object containing user details.
 * @returns Object containing:
 *   - calories: Calculated daily caloric requirement.
 *   - macronutrients: Recommended daily macronutrient/micronutrient targets.
 */
export function calculateNutritionTargets(
  nutritionalGoal: NutritionalGoalType,
  activityLevel: ActivityLevelType,
  input: CaloricRequirementRequest,
): {
  calories: number;
  macronutrients: ReturnType<typeof calculateMacronutrients>;
} {
  const calories = calculateDailyCalorieRequirements(
    nutritionalGoal,
    activityLevel,
    input,
  );
  const macronutrients = calculateMacronutrients(calories, input.weight);
  return { calories, macronutrients };
}

/**
 * Calculates daily caloric requirements based on user input.
 *
 * Function uses Mifflin-St Jeor Equation to calculate Basal Metabolic Rate (BMR),
 * applies activity level multiplier, and adjusts result based on user's goal.
 *
 * @param nutritionalGoal - User's nutritional goal (maintenance, fat loss, muscle gain, etc.)
 * @param activityLevel - User's physical activity level (sedentary, lightly active, etc.)
 * @param input - Object containing user's details:
 *   - `gender`: Gender of user ("male" or "female").
 *   - `weight`: Weight of user in kilograms.
 *   - `height`: Height of user in centimeters.
 *   - `age`: Age of user in years.
 *   - `activityLevel`: Activity level of user, used to determine multiplier.
 *   - `goal`: User's goal (e.g., weight loss, maintenance, or gain).
 * @returns Calculated daily caloric requirement, rounded to nearest whole number.
 */
function calculateDailyCalorieRequirements(
  nutritionalGoal: NutritionalGoalType,
  activityLevel: ActivityLevelType,
  input: CaloricRequirementRequest,
): number {
  // calculate BMR using Mifflin-St Jeor Equation
  let bmr: number;
  if (input.gender === "male") {
    bmr = 10 * input.weight + 6.25 * input.height - 5 * input.age + 5;
  } else {
    bmr = 10 * input.weight + 6.25 * input.height - 5 * input.age - 161;
  }

  // apply activity level multiplier
  const activityMultiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  const maintenanceCalories = bmr * activityMultiplier;

  // apply goal adjustment
  const goalAdjustment = GOAL_ADJUSTMENTS[nutritionalGoal] || 0;
  const finalCalories = maintenanceCalories + goalAdjustment;

  return Math.round(finalCalories);
}

/**
 * Calculates recommended daily macronutrient and micronutrient targets based on total calorie intake and body weight.
 *
 * @param totalCalories - Total daily calorie intake in kilocalories (kcal).
 * @param weightKg - Individual's body weight in kilograms (kg).
 * @returns Object containing recommended daily grams/milligrams for:
 * - `protein`: Protein in grams (2g per kg body weight).
 * - `fat`: Fat in grams (25% of total calories, 9 kcal/g).
 * - `carbs`: Carbohydrates in grams (remaining calories after protein and fat, 4 kcal/g).
 * - `fibre`: Dietary fibre in grams (14g per 1000 kcal).
 * - `sugar`: Free sugars in grams (10% of total calories, 4 kcal/g).
 * - `sodium`: Sodium in milligrams (max 2300mg per day).
 *
 * @remarks
 * - Protein and fat are calculated first, with carbohydrates making up remaining calories.
 * - Fibre and sugar are based on general dietary guidelines (WHO and other sources).
 * - Sodium is set to recommended maximum intake.
 */
function calculateMacronutrients(
  totalCalories: number,
  weightKg: number,
): {
  protein: number;
  fat: number;
  carbs: number;
  fibre: number;
  sugar: number;
  sodium: number;
} {
  // protein: 2g per kg
  const proteinGrams = Math.round(weightKg * 2);

  // fat: 25% of total calories, 1g fat = 9 kcal
  const fatCalories = totalCalories * 0.25;
  const fatGrams = Math.round(fatCalories / 9);

  // carbs: remaining calories, 1g carb = 4 kcal
  const proteinCalories = proteinGrams * 4;
  const carbsCalories = totalCalories - (proteinCalories + fatCalories);
  const carbsGrams = Math.round(carbsCalories / 4);

  // fibre: 14g per 1000 kcal (general guideline)
  const fibreGrams = Math.round((totalCalories / 1000) * 14);

  // sugar: WHO recommends less than 10% of total calories from free sugars
  const sugarCalories = totalCalories * 0.1;
  const sugarGrams = Math.round(sugarCalories / 4);

  // sodium: Recommended max 2300mg per day
  const sodiumMg = 2300;

  return {
    protein: proteinGrams,
    fat: fatGrams,
    carbs: carbsGrams,
    fibre: fibreGrams,
    sugar: sugarGrams,
    sodium: sodiumMg,
  };
}
