/**
 * Interface representing custom caloric requirements for meal plan.
 * Specifies total calories and caloric breakdown for each macronutrient per day.
 */
export interface CustomCaloricRequirements {
  total_calories: number;
  protein_calories: number;
  carbohydrate_calories: number;
  fat_calories: number;
  fiber_calories: number;
  sugar_calories: number;
  sodium_mg: number;
}
