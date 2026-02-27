import {
  Meal,
  MealPlan,
  MealPlanResponse,
} from "./interfaces/MealPlanResponse";
import {
  createMealByMacros,
  calculateDailyMacroGramsByRatios,
} from "./utils/food";
import { calculateNutritionTargets } from "./utils/calories";
import { MealPlanRequest } from "./interfaces/MealPlanRequest";
import { CustomCaloricRequirements } from "./interfaces/CustomCaloricRequirements";
import { CustomMacronutrientRatios } from "./interfaces/CustomMacronutrientRatios";
import { CaloricRequirementRequest } from "./interfaces/CaloricRequirementRequest";
import "dotenv/config";

/**
 * Generates meal plans based on the provided meal plan request.
 *
 * Determines type of calorie calculation required from request,
 * then generates meal plan accordingly using one of following strategies:
 * - By remaining calories (using activity level and other requirements)
 * - By custom caloric requirements (using specific calorie values for macronutrients)
 * - By custom macronutrient ratios (using specified ratios for protein, carbs, and fats)
 *
 * @param mealPlanRequest - Request object containing user preferences and requirements for meal planning.
 * @returns Object containing an array of generated meal plans.
 */
export function createMealPlans(
  mealPlanRequest: MealPlanRequest,
): MealPlanResponse {
  const mealPlans: MealPlan[] = [];
  const mealsForDays = mealPlanRequest.meals_for_days || 1;

  const calorieCalculationType:
    | CaloricRequirementRequest
    | CustomCaloricRequirements
    | CustomMacronutrientRatios = getCalorieCalculationType(mealPlanRequest);

  for (let day = 0; day < mealsForDays; day++) {
    if (
      calorieCalculationType &&
      "age" in calorieCalculationType &&
      "gender" in calorieCalculationType &&
      "height" in calorieCalculationType &&
      "weight" in calorieCalculationType
    ) {
      const mealPlan = getMealPlanByRequiredCalories(
        calorieCalculationType as CaloricRequirementRequest,
        { ...mealPlanRequest, meals_for_days: 1 },
      );
      mealPlans.push(mealPlan);
    } else if (
      calorieCalculationType &&
      "total_calories" in calorieCalculationType &&
      "protein_calories" in calorieCalculationType &&
      "carbohydrate_calories" in calorieCalculationType &&
      "fat_calories" in calorieCalculationType &&
      "fiber_calories" in calorieCalculationType &&
      "sugar_calories" in calorieCalculationType &&
      "sodium_mg" in calorieCalculationType
    ) {
      const mealPlan = getMealPlanByCustomCalories(calorieCalculationType, {
        ...mealPlanRequest,
        meals_for_days: 1,
      });
      mealPlans.push(mealPlan);
    } else if (
      calorieCalculationType &&
      "total_calories" in calorieCalculationType &&
      "protein_ratio" in calorieCalculationType &&
      "carbohydrate_ratio" in calorieCalculationType &&
      "fat_ratio" in calorieCalculationType &&
      "fiber_ratio" in calorieCalculationType &&
      "sugar_ratio" in calorieCalculationType &&
      "sodium_ratio" in calorieCalculationType
    ) {
      const mealPlan = getMealPlanByMacronutrientRatios(
        calorieCalculationType,
        { ...mealPlanRequest, meals_for_days: 1 },
      );
      mealPlans.push(mealPlan);
    } else {
      throw new Error(
        "Invalid calorie calculation type provided in meal plan request.",
      );
    }
  }

  return {
    mealsPlans: mealPlans,
  };
}

/**
 * Determines index of preferred meal based on meal time preference.
 *
 * @param mealTimePreference - Preferred meal time (e.g., Breakfast, Lunch, Dinner).
 * @param mealsPerDay - Total number of meals planned for day.
 * @returns Index of preferred meal.
 */
function getPreferredMealIndex(
  mealTimePreference: string,
  mealsPerDay: number,
): number {
  if (mealTimePreference === "Breakfast") {
    return 0;
  } else if (mealTimePreference === "Lunch") {
    return 1;
  } else if (mealTimePreference === "Dinner") {
    return mealsPerDay - 1;
  }
  return 0;
}

/**
 * Determines caloric requirement or calculation type from meal plan request.
 *
 * Checks provided `MealPlanRequest` object for following properties, in order of precedence:
 * 1. `caloric_requirement_request`
 * 2. `custom_caloric_requirements`
 * 3. `custom_macronutrient_ratios`
 *
 * Returns first property found. If none of these properties are present, an error is thrown.
 *
 * @param mealPlanRequest - Meal plan request object containing caloric or macronutrient information.
 * @returns Caloric requirement request, custom caloric requirements, or custom macronutrient ratios.
 * @throws {Error} If none of expected properties are present in meal plan request.
 */
function getCalorieCalculationType(
  mealPlanRequest: MealPlanRequest,
):
  | CaloricRequirementRequest
  | CustomCaloricRequirements
  | CustomMacronutrientRatios {
  if (mealPlanRequest.caloric_requirement_request) {
    return mealPlanRequest.caloric_requirement_request;
  } else if (mealPlanRequest.custom_caloric_requirements) {
    return mealPlanRequest.custom_caloric_requirements;
  } else if (mealPlanRequest.custom_macronutrient_ratios) {
    return mealPlanRequest.custom_macronutrient_ratios;
  }
  throw new Error(
    "No caloric requirements or macronutrient ratios provided in meal plan request.",
  );
}

/**
 * Generates meal plan based on required daily caloric intake and user preferences.
 *
 * Calculates distribution of calories and macronutrients across specified number of meals per day,
 * taking into account preferred meal time (e.g., breakfast, lunch, dinner) that receives higher proportion of daily calories.
 * Iterates over number of days requested, allocating calories and macronutrients for each meal, and constructs meal plan accordingly.
 *
 * @param calorieCalculationType - Caloric requirement calculation request, containing user-specific data for nutrition targets.
 * @param mealPlanRequest - Meal plan request, including meal time preference, number of meals per day, and number of days.
 * @returns Meal plan object containing generated meals for requested days.
 *
 * @remarks
 * - Preferred meal receives 40% of daily calories, while remaining meals share rest equally.
 * - Macronutrient targets are adjusted as meals are generated to ensure nutritional balance.
 * - If remaining daily calories are depleted before all meals are allocated, loop breaks early for that day.
 */
function getMealPlanByRequiredCalories(
  calorieCalculationType: CaloricRequirementRequest,
  mealPlanRequest: MealPlanRequest,
): MealPlan {
  const mealTimePreference = mealPlanRequest.meal_time_preference;
  const mealsPerDay = mealPlanRequest.meals_per_day;
  const meals: Meal[] = [];

  const preferredMealIndex = getPreferredMealIndex(
    mealTimePreference,
    mealsPerDay,
  );

  const dailyCaloricRequirements = calculateNutritionTargets(
    mealPlanRequest.nutritional_goal,
    mealPlanRequest.activity_level,
    calorieCalculationType,
  );

  let remainingDailyCalories = dailyCaloricRequirements.calories;

  const remainingDailyMacros = {
    protein: dailyCaloricRequirements.macronutrients.protein,
    fat: dailyCaloricRequirements.macronutrients.fat,
    carbs: dailyCaloricRequirements.macronutrients.carbs,
    fibre: dailyCaloricRequirements.macronutrients.fibre,
    sodium: dailyCaloricRequirements.macronutrients.sodium,
    sugar: dailyCaloricRequirements.macronutrients.sugar,
  };

  const macronutrientsPerMeal = {
    protein: Math.round(remainingDailyMacros.protein / mealsPerDay),
    fat: Math.round(remainingDailyMacros.fat / mealsPerDay),
    carbs: Math.round(remainingDailyMacros.carbs / mealsPerDay),
    fibre: Math.round(remainingDailyMacros.fibre / mealsPerDay),
    sodium: Math.round(remainingDailyMacros.sodium / mealsPerDay),
    sugar: Math.round(remainingDailyMacros.sugar / mealsPerDay),
  };

  const preferredMealCaloriesRatio = Number(
    process.env.NEXT_PUBLIC_PREFERRED_MEAL_PERCENTAGE,
  );

  const preferredMealCaloriesPerDay = Math.floor(
    remainingDailyCalories * preferredMealCaloriesRatio,
  );

  const caloriesPerMeal = Math.floor(
    (remainingDailyCalories - preferredMealCaloriesPerDay) / (mealsPerDay - 1),
  );

  for (let mealIndex = 0; mealIndex < mealsPerDay; mealIndex++) {
    if (remainingDailyCalories <= 0) {
      break; // no more calories left to allocate
    }

    if (mealIndex === preferredMealIndex) {
      const meal: Meal = createMealByMacros(
        mealIndex,
        preferredMealCaloriesPerDay,
        macronutrientsPerMeal,
      );
      meals.push(meal);

      remainingDailyMacros.protein = Math.round(
        remainingDailyMacros.protein - meal.meal_nutrition_facts.protein,
      );
      remainingDailyMacros.fat = Math.round(
        remainingDailyMacros.fat - meal.meal_nutrition_facts.fat,
      );
      remainingDailyMacros.carbs = Math.round(
        remainingDailyMacros.carbs - meal.meal_nutrition_facts.carbohydrates,
      );
      remainingDailyMacros.fibre = Math.round(
        remainingDailyMacros.fibre - meal.meal_nutrition_facts.fiber,
      );
      remainingDailyMacros.sodium = Math.round(
        remainingDailyMacros.sodium - meal.meal_nutrition_facts.sodium,
      );
      remainingDailyMacros.sugar = Math.round(
        remainingDailyMacros.sugar - meal.meal_nutrition_facts.sugar,
      );
      remainingDailyCalories = Math.round(
        remainingDailyCalories - meal.meal_nutrition_facts.calories,
      );

      continue;
    }

    const meal: Meal = createMealByMacros(
      mealIndex,
      caloriesPerMeal,
      macronutrientsPerMeal,
    );
    meals.push(meal);

    remainingDailyMacros.protein = Math.round(
      remainingDailyMacros.protein - meal.meal_nutrition_facts.protein,
    );
    remainingDailyMacros.fat = Math.round(
      remainingDailyMacros.fat - meal.meal_nutrition_facts.fat,
    );
    remainingDailyMacros.carbs = Math.round(
      remainingDailyMacros.carbs - meal.meal_nutrition_facts.carbohydrates,
    );
    remainingDailyMacros.fibre = Math.round(
      remainingDailyMacros.fibre - meal.meal_nutrition_facts.fiber,
    );
    remainingDailyMacros.sodium = Math.round(
      remainingDailyMacros.sodium - meal.meal_nutrition_facts.sodium,
    );
    remainingDailyMacros.sugar = Math.round(
      remainingDailyMacros.sugar - meal.meal_nutrition_facts.sugar,
    );
    remainingDailyCalories = Math.round(
      remainingDailyCalories - meal.meal_nutrition_facts.calories,
    );
  }

  return { meals } as MealPlan;
}

/**
 * Generates meal plan based on custom caloric and macronutrient requirements.
 *
 * Allocates calories and macronutrients across specified number of meals per day,
 * taking into account user preferences for meal timing and preferred meal with higher calorie ratio.
 *
 * @param calorieCalculationType - User's custom caloric and macronutrient requirements.
 * @param mealPlanRequest - Meal plan request containing user preferences and meal settings.
 * @returns Meal plan object containing generated meals for requested days.
 */
function getMealPlanByCustomCalories(
  calorieCalculationType: CustomCaloricRequirements,
  mealPlanRequest: MealPlanRequest,
): MealPlan {
  const mealTimePreference = mealPlanRequest.meal_time_preference;
  const mealsPerDay = mealPlanRequest.meals_per_day;
  const meals: Meal[] = [];

  const preferredMealIndex = getPreferredMealIndex(
    mealTimePreference,
    mealsPerDay,
  );

  let remainingDailyCalories = calorieCalculationType.total_calories;

  const remainingDailyMacros = {
    protein: calorieCalculationType.protein_calories,
    fat: calorieCalculationType.fat_calories,
    carbs: calorieCalculationType.carbohydrate_calories,
    fibre: calorieCalculationType.fiber_calories,
    sodium: calorieCalculationType.sodium_mg,
    sugar: calorieCalculationType.sugar_calories,
  };

  const macronutrientsPerMeal = {
    protein: Math.round(remainingDailyMacros.protein / mealsPerDay),
    fat: Math.round(remainingDailyMacros.fat / mealsPerDay),
    carbs: Math.round(remainingDailyMacros.carbs / mealsPerDay),
    fibre: Math.round(remainingDailyMacros.fibre / mealsPerDay),
    sodium: Math.round(remainingDailyMacros.sodium / mealsPerDay),
    sugar: Math.round(remainingDailyMacros.sugar / mealsPerDay),
  };

  const preferredMealCaloriesRatio = Number(
    process.env.NEXT_PUBLIC_PREFERRED_MEAL_PERCENTAGE,
  );

  const preferredMealCaloriesPerDay = Math.floor(
    remainingDailyCalories * preferredMealCaloriesRatio,
  );

  const caloriesPerMeal = Math.floor(
    (remainingDailyCalories - preferredMealCaloriesPerDay) / (mealsPerDay - 1),
  );

  for (let mealIndex = 0; mealIndex < mealsPerDay; mealIndex++) {
    if (remainingDailyCalories <= 0) {
      break; // no more calories left to allocate
    }

    if (mealIndex === preferredMealIndex) {
      const meal: Meal = createMealByMacros(
        mealIndex,
        preferredMealCaloriesPerDay,
        macronutrientsPerMeal,
      );
      meals.push(meal);

      remainingDailyMacros.protein = Math.round(
        remainingDailyMacros.protein - meal.meal_nutrition_facts.protein,
      );
      remainingDailyMacros.fat = Math.round(
        remainingDailyMacros.fat - meal.meal_nutrition_facts.fat,
      );
      remainingDailyMacros.carbs = Math.round(
        remainingDailyMacros.carbs - meal.meal_nutrition_facts.carbohydrates,
      );
      remainingDailyMacros.fibre = Math.round(
        remainingDailyMacros.fibre - meal.meal_nutrition_facts.fiber,
      );
      remainingDailyMacros.sodium = Math.round(
        remainingDailyMacros.sodium - meal.meal_nutrition_facts.sodium,
      );
      remainingDailyMacros.sugar = Math.round(
        remainingDailyMacros.sugar - meal.meal_nutrition_facts.sugar,
      );
      remainingDailyCalories = Math.round(
        remainingDailyCalories - meal.meal_nutrition_facts.calories,
      );

      continue;
    }

    const meal: Meal = createMealByMacros(
      mealIndex,
      caloriesPerMeal,
      macronutrientsPerMeal,
    );
    meals.push(meal);

    remainingDailyMacros.protein = Math.round(
      remainingDailyMacros.protein - meal.meal_nutrition_facts.protein,
    );
    remainingDailyMacros.fat = Math.round(
      remainingDailyMacros.fat - meal.meal_nutrition_facts.fat,
    );
    remainingDailyMacros.carbs = Math.round(
      remainingDailyMacros.carbs - meal.meal_nutrition_facts.carbohydrates,
    );
    remainingDailyMacros.fibre = Math.round(
      remainingDailyMacros.fibre - meal.meal_nutrition_facts.fiber,
    );
    remainingDailyMacros.sodium = Math.round(
      remainingDailyMacros.sodium - meal.meal_nutrition_facts.sodium,
    );
    remainingDailyMacros.sugar = Math.round(
      remainingDailyMacros.sugar - meal.meal_nutrition_facts.sugar,
    );
    remainingDailyCalories = Math.round(
      remainingDailyCalories - meal.meal_nutrition_facts.calories,
    );
  }

  return { meals } as MealPlan;
}

/**
 * Generates meal plan based on custom macronutrient ratios and user preferences.
 *
 * Distributes total daily calories and macronutrients (protein, fat, carbohydrates, fiber, sugar, sodium)
 * across specified number of meals per day, with preferred meal receiving higher proportion of calories.
 * Iterates over requested number of days, allocating calories and macronutrients for each meal,
 * and constructs meal plan accordingly.
 *
 * @param calorieCalculationType - Object containing total calories and macronutrient ratios for meal plan.
 * @param mealPlanRequest - Object containing user preferences such as meal time, number of meals per day, and number of days.
 * @returns MealPlan object containing generated meals for requested days.
 */
function getMealPlanByMacronutrientRatios(
  calorieCalculationType: CustomMacronutrientRatios,
  mealPlanRequest: MealPlanRequest,
): MealPlan {
  const mealTimePreference = mealPlanRequest.meal_time_preference;
  const mealsPerDay = mealPlanRequest.meals_per_day;
  const meals: Meal[] = [];

  const preferredMealIndex = getPreferredMealIndex(
    mealTimePreference,
    mealsPerDay,
  );

  let remainingDailyCalories = calorieCalculationType.total_calories;
  const remainingDailyMacros = calculateDailyMacroGramsByRatios(
    calorieCalculationType,
  );

  const macronutrientsPerMeal = {
    protein: Math.floor(remainingDailyMacros.protein_g / mealsPerDay),
    fat: Math.floor(remainingDailyMacros.fat_g / mealsPerDay),
    carbs: Math.floor(remainingDailyMacros.carbohydrates_g / mealsPerDay),
    fibre: Math.floor(remainingDailyMacros.fiber_g / mealsPerDay),
    sugar: Math.floor(remainingDailyMacros.sugar_g / mealsPerDay),
    sodium: Math.floor(remainingDailyMacros.sodium_g / mealsPerDay),
  };

  const preferredMealCaloriesRatio = Number(
    process.env.NEXT_PUBLIC_PREFERRED_MEAL_PERCENTAGE,
  );

  const preferredMealCaloriesPerDay = Math.floor(
    remainingDailyCalories * preferredMealCaloriesRatio,
  );

  const caloriesPerMeal = Math.floor(
    (remainingDailyCalories - preferredMealCaloriesPerDay) / (mealsPerDay - 1),
  );

  for (let mealIndex = 0; mealIndex < mealsPerDay; mealIndex++) {
    if (remainingDailyCalories <= 0) {
      break; // no more calories left to allocate
    }

    if (mealIndex === preferredMealIndex) {
      const meal: Meal = createMealByMacros(
        mealIndex,
        preferredMealCaloriesPerDay,
        macronutrientsPerMeal,
      );
      meals.push(meal);

      remainingDailyMacros.protein_g = Math.round(
        remainingDailyMacros.protein_g - meal.meal_nutrition_facts.protein,
      );
      remainingDailyMacros.fat_g = Math.round(
        remainingDailyMacros.fat_g - meal.meal_nutrition_facts.fat,
      );
      remainingDailyMacros.carbohydrates_g = Math.round(
        remainingDailyMacros.carbohydrates_g -
          meal.meal_nutrition_facts.carbohydrates,
      );
      remainingDailyMacros.fiber_g = Math.round(
        remainingDailyMacros.fiber_g - meal.meal_nutrition_facts.fiber,
      );
      remainingDailyMacros.sugar_g = Math.round(
        remainingDailyMacros.sugar_g - meal.meal_nutrition_facts.sugar,
      );
      remainingDailyMacros.sodium_g = Math.round(
        remainingDailyMacros.sodium_g - meal.meal_nutrition_facts.sodium,
      );
      remainingDailyCalories = Math.round(
        remainingDailyCalories - meal.meal_nutrition_facts.calories,
      );

      continue;
    }

    const meal: Meal = createMealByMacros(
      mealIndex,
      caloriesPerMeal,
      macronutrientsPerMeal,
    );
    meals.push(meal);

    remainingDailyMacros.protein_g = Math.round(
      remainingDailyMacros.protein_g - meal.meal_nutrition_facts.protein,
    );
    remainingDailyMacros.fat_g = Math.round(
      remainingDailyMacros.fat_g - meal.meal_nutrition_facts.fat,
    );
    remainingDailyMacros.carbohydrates_g = Math.round(
      remainingDailyMacros.carbohydrates_g -
        meal.meal_nutrition_facts.carbohydrates,
    );
    remainingDailyMacros.fiber_g = Math.round(
      remainingDailyMacros.fiber_g - meal.meal_nutrition_facts.fiber,
    );
    remainingDailyMacros.sugar_g = Math.round(
      remainingDailyMacros.sugar_g - meal.meal_nutrition_facts.sugar,
    );
    remainingDailyMacros.sodium_g = Math.round(
      remainingDailyMacros.sodium_g - meal.meal_nutrition_facts.sodium,
    );
    remainingDailyCalories = Math.round(
      remainingDailyCalories - meal.meal_nutrition_facts.calories,
    );
  }

  return { meals } as MealPlan;
}
