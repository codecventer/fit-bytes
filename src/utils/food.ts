import { MealType } from "@/types/MealType";
import { FoodAllergyType } from "@/types/FoodAllergyType";
import { Meal, Food } from "@/interfaces/MealPlanResponse";
import { CustomMacronutrientRatios } from "@/interfaces/CustomMacronutrientRatios";
import "dotenv/config";

import foods from "../data/meal/foods.json";

/**
 * Represents detailed information about food item, including name, type,
 * nutritional facts per 100 grams, and any associated dietary restrictions.
 */
interface FoodData {
  name: string;
  type: string;
  food_nutrition_facts: {
    calories_per_100_g: number;
    protein_per_100_g: number;
    carbohydrates_per_100_g: number;
    fat_per_100_g: number;
    fiber_per_100_g: number;
    sugar_per_100_g: number;
    sodium_per_100_g: number;
  };
  dietary_restrictions: FoodAllergyType[];
}

/**
 * Creates meal based on specified macronutrient targets and calorie distribution.
 *
 * Allocates number of food items to meal based on target number of calories
 * and desired macronutrient values. It first distributes calories evenly across base number of foods,
 * then allocates any remaining calories to additional food item. Macronutrient values are reduced
 * as foods are added to meal.
 *
 * @param {number} mealNumber - Index of meal being created (e.g., 1 for breakfast, 2 for lunch).
 * @param {number} caloriesPerMeal - Total number of calories to allocate for meal.
 * @param {Object} macronutrientsPerMeal - Target macronutrient values for meal.
 * @param {number} macronutrientsPerMeal.protein - Target protein in grams.
 * @param {number} macronutrientsPerMeal.fat - Target fat in grams.
 * @param {number} macronutrientsPerMeal.carbs - Target carbohydrates in grams.
 * @param {number} macronutrientsPerMeal.fibre - Target fibre in grams.
 * @param {number} macronutrientsPerMeal.sugar - Target sugar in grams.
 * @param {number} macronutrientsPerMeal.sodium - Target sodium in milligrams.
 *
 * @returns {Meal} Constructed meal object, including meal type, foods, and initial nutrition facts.
 *
 * @throws Will throw error if required environment variables (e.g., NEXT_PUBLIC_FOODS_PER_MEAL) are missing or invalid.
 */
export function createMealByMacros(
  mealNumber: number,
  caloriesPerMeal: number,
  macronutrientsPerMeal: {
    protein: number;
    fat: number;
    carbs: number;
    fibre: number;
    sugar: number;
    sodium: number;
  },
): Meal {
  let remainingCalories = caloriesPerMeal;
  const mealFoods: Food[] = [];
  const mealType = mapMealIndexToMealType(mealNumber);

  const baseFoodsCount = Number(process.env.NEXT_PUBLIC_FOODS_PER_MEAL);
  const baseCalories = Math.floor(caloriesPerMeal / baseFoodsCount);

  // allocate base amount of foods
  for (let i = 0; i < baseFoodsCount; i++) {
    const foodData: FoodData = getFoodData();
    const food = calculateServingSize(foodData, baseCalories);
    mealFoods.push(food);
    macronutrientsPerMeal.protein -= food.food_nutrition_facts.protein;
    macronutrientsPerMeal.fat -= food.food_nutrition_facts.fat;
    macronutrientsPerMeal.carbs -= food.food_nutrition_facts.carbohydrates;
    macronutrientsPerMeal.fibre -= food.food_nutrition_facts.fiber;
    macronutrientsPerMeal.sugar -= food.food_nutrition_facts.sugar;
    macronutrientsPerMeal.sodium -= food.food_nutrition_facts.sodium;
    remainingCalories -= food.serving_calories;
  }

  // allocate any remaining calories/macros to a remaining food
  if (remainingCalories > 0) {
    const foodData: FoodData = getFoodData();
    const food = calculateServingSize(foodData, remainingCalories);
    mealFoods.push(food);
    macronutrientsPerMeal.protein -= food.food_nutrition_facts.protein;
    macronutrientsPerMeal.fat -= food.food_nutrition_facts.fat;
    macronutrientsPerMeal.carbs -= food.food_nutrition_facts.carbohydrates;
    macronutrientsPerMeal.fibre -= food.food_nutrition_facts.fiber;
    macronutrientsPerMeal.sugar -= food.food_nutrition_facts.sugar;
    macronutrientsPerMeal.sodium -= food.food_nutrition_facts.sodium;
    remainingCalories -= food.serving_calories;
  }

  return {
    type: mealType,
    meal_number: mealNumber,
    meal_calories: Math.round(
      mealFoods.reduce((sum, food) => sum + (food.serving_calories || 0), 0),
    ),
    foods: mealFoods,
    meal_nutrition_facts: {
      calories: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.calories || 0),
          0,
        ),
      ),
      protein: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.protein || 0),
          0,
        ),
      ),
      carbohydrates: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.carbohydrates || 0),
          0,
        ),
      ),
      fat: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.fat || 0),
          0,
        ),
      ),
      fiber: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.fiber || 0),
          0,
        ),
      ),
      sugar: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.sugar || 0),
          0,
        ),
      ),
      sodium: Math.round(
        mealFoods.reduce(
          (sum, food) => sum + (food.food_nutrition_facts.sodium || 0),
          0,
        ),
      ),
    },
  };
}

/**
 * Maps meal index (starting from 0) to MealType.
 * @param mealIndex Meal index (0-based).
 * @returns Corresponding MealType.
 */
function mapMealIndexToMealType(mealIndex: number): MealType {
  switch (mealIndex) {
    case 0:
      return MealType.BREAKFAST;
    case 1:
      return MealType.LUNCH;
    case 2:
      return MealType.DINNER;
    default:
      return MealType.OTHER;
  }
}

/**
 * Calculates serving size in grams required to meet target number of calories
 * and returns new Food object with all nutritional values scaled to that serving size.
 *
 * @param {FoodData} foodData - JSON food object with nutritional values per 100 grams.
 * @param {number} targetCalories - Desired number of calories to calculate serving size for.
 * @returns {Food} New Food object with:
 *   - Nutritional values scaled to serving size.
 *   - `serving_size_in_grams`: Grams required to meet target calories.
 *   - `serving_calories`: Total calories for scaled serving (equal to targetCalories).
 *
 * @throws {Error} If food has invalid or zero calories per 100 grams.
 */
function calculateServingSize(
  foodData: FoodData,
  targetCalories: number,
): Food {
  const caloriesPer100g = foodData.food_nutrition_facts.calories_per_100_g;
  if (caloriesPer100g <= 0) {
    throw new Error("Invalid calorie information for food.");
  }

  const grams = (targetCalories / caloriesPer100g) * 100;
  const factor = grams / 100;

  return {
    ...foodData,
    food_nutrition_facts: {
      calories: Math.round(
        foodData.food_nutrition_facts.calories_per_100_g * factor,
      ),
      protein: Math.round(
        foodData.food_nutrition_facts.protein_per_100_g * factor,
      ),
      carbohydrates: Math.round(
        foodData.food_nutrition_facts.carbohydrates_per_100_g * factor,
      ),
      fat: Math.round(foodData.food_nutrition_facts.fat_per_100_g * factor),
      fiber: Math.round(foodData.food_nutrition_facts.fiber_per_100_g * factor),
      sugar: Math.round(foodData.food_nutrition_facts.sugar_per_100_g * factor),
      sodium: Math.round(
        foodData.food_nutrition_facts.sodium_per_100_g * factor,
      ),
    },
    dietary_restrictions: foodData.dietary_restrictions,
    serving_size_in_grams: Math.round(grams),
    serving_calories: Math.round(targetCalories),
  };
}

/**
 * Returns random food item from available foods list.
 *
 * @returns {FoodData} Food object with dietary restrictions cast to FoodAllergyType[].
 */
function getFoodData(): FoodData {
  const randomIndex = Math.floor(Math.random() * foods.length);
  const food = foods[randomIndex];

  return {
    ...food,
    dietary_restrictions: food.dietary_restrictions as FoodAllergyType[],
  };
}

/**
 * Calculates daily macronutrient targets (in grams) based on total calorie goal
 * and specified macronutrient ratios, including sodium.
 *
 * @param {CustomMacronutrientRatios} ratios - Object containing total calorie target and nutrient ratios.
 * @returns Object representing daily target amounts for each nutrient:
 *   - `protein_g`, `carbohydrates_g`, `fat_g`, `fiber_g`, `sugar_g`, `sodium_g` (in grams).
 *
 * @throws {Error} If total of all nutrient ratios is <= 0 or exceeds 1.
 */
export function calculateDailyMacroGramsByRatios(
  ratios: CustomMacronutrientRatios,
): {
  protein_g: number;
  carbohydrates_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  sodium_g: number;
} {
  const {
    total_calories,
    protein_ratio,
    carbohydrate_ratio,
    fat_ratio,
    fiber_ratio,
    sugar_ratio,
  } = ratios;

  const totalRatio =
    protein_ratio + carbohydrate_ratio + fat_ratio + fiber_ratio + sugar_ratio;

  if (totalRatio > 1 || totalRatio <= 0) {
    throw new Error("Macronutrient ratios must sum to 1 (or 100%).");
  }

  return {
    protein_g: (total_calories * protein_ratio) / 4,
    carbohydrates_g: (total_calories * carbohydrate_ratio) / 4,
    fat_g: (total_calories * fat_ratio) / 9,
    fiber_g: (total_calories * fiber_ratio) / 2,
    sugar_g: (total_calories * sugar_ratio) / 4,
    sodium_g: (total_calories * (ratios.sodium_ratio ?? 0)) / 0.004, // 1mg sodium = 0.004 kcal
  };
}
