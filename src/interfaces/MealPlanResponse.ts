import { MealType } from "@/types/MealType";
import { FoodAllergyType } from "@/types/FoodAllergyType";

/**
 * Represents generated meal response object
 */
export interface MealPlanResponse {
  mealsPlans: MealPlan[];
}

/**
 * Represents collection of meals for specific day
 */
export interface MealPlan {
  meals: Meal[];
  total_calories: number;
  total_protein: number;
  total_carbohydrates: number;
  total_fat: number;
  total_fiber: number;
  total_sugar: number;
  total_sodium: number;
}

/**
 * Represents meal with detailed information including type,
 * foods, meal number, and nutritional facts.
 */
export interface Meal {
  type: MealType;
  meal_number: number;
  meal_calories: number;
  foods: Food[];
  meal_nutrition_facts: {
    calories: number;
    protein: number;
    carbohydrates: number;
    fat: number;
    fiber: number;
    sugar: number;
    sodium: number;
  };
}

/**
 * Represents food item with its nutritional facts and dietary restrictions.
 */
export interface Food {
  name: string;
  type: string;
  food_nutrition_facts: {
    calories: number;
    protein: number;
    carbohydrates: number;
    fat: number;
    fiber: number;
    sugar: number;
    sodium: number;
  };
  dietary_restrictions: FoodAllergyType[];
  serving_size_in_grams: number;
  serving_calories: number;
}
