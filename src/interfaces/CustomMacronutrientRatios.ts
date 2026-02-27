/**
 * Interface representing custom macronutrient ratios for meal plan.
 * Specifies total calories and ratio for each macronutrient per day.
 */
export interface CustomMacronutrientRatios {
  total_calories: number;
  protein_ratio: number;
  carbohydrate_ratio: number;
  fat_ratio: number;
  fiber_ratio: number;
  sugar_ratio: number;
  sodium_ratio: number;
}
