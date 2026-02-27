import { WorkoutType } from "@/types/WorkoutType";
import { FitnessGoalType } from "@/types/FitnessGoalType";
import { MuscleGroupType } from "@/types/MuscleGroupType";
import { FoodAllergyType } from "@/types/FoodAllergyType";
import { ActivityLevelType } from "@/types/ActivityLevelType";
import { NutritionalGoalType } from "@/types/NutritionalGoalType";
import { OrderExercisesByType } from "@/types/OrderExercisesByType";
import { CalorieCalculationType } from "@/types/CalorieCalculationType";
import { MealTimePreferenceType } from "@/types/MealTimePreferenceType";

/**
 * Interface representing response object containing all available data types.
 * Includes workout types, equipment data, muscle groups, fitness goals, and order by types.
 * Mostly used by /api/list/all endpoint to return all available options in single request.
 */
export interface AllResponse {
  activity_levels: ActivityLevelType[];
  calorie_calculation_types: CalorieCalculationType[];
  fitness_goals: FitnessGoalType[];
  food_allergy_types: FoodAllergyType[];
  meal_time_preferences: MealTimePreferenceType[];
  muscle_groups: MuscleGroupType[];
  nutritional_goals: NutritionalGoalType[];
  order_by_types: OrderExercisesByType[];
  workout_types: WorkoutType[];
  equipment: Array<{
    name: string;
    data: any;
  }>;
}
