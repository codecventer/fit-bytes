import { WorkoutType } from "@/types/WorkoutType";
import { FitnessGoalType } from "@/types/FitnessGoalType";
import { MuscleGroupType } from "@/types/MuscleGroupType";
import { OrderExercisesByType } from "@/types/OrderExercisesByType";

/**
 * Represents generated workout request object
 */
export interface WorkoutPlanRequest {
  user_email: string;
  user_password: string;
  workout_types: WorkoutType[];
  equipment_available: string[];
  muscle_groups: MuscleGroupType[];
  number_of_exercises: number;
  number_of_workouts: number;
  include_supersets: boolean;
  fitness_goal: FitnessGoalType;
  order_by: OrderExercisesByType;
  laps?: number;
}
