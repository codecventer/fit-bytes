import { getEnumKeyByValue } from "./enum";
import { WorkoutType } from "@/types/WorkoutType";

import aerobicExercises from "../data/workout/aerobic_exercises.json";
import bodyweightExercises from "../data/workout/bodyweight_exercises.json";
import bootcampExercises from "../data/workout/bootcamp_exercises.json";
import cardioExercises from "../data/workout/cardio_exercises.json";
import crossfitExercises from "../data/workout/crossfit_exercises.json";
import functionalExercises from "../data/workout/functional_exercises.json";
import hiitExercises from "../data/workout/hiit_exercises.json";
import strengthExercises from "../data/workout/strength_exercises.json";
import suspensionExercises from "../data/workout/suspension_exercises.json";

/**
 * Gets exercise data based on workout types
 *
 * @param workoutTypes - Workout types to get exercises for
 * @returns Array of exercises for specified workout types
 */
export function getExercisesByWorkoutTypes(workoutTypes: WorkoutType[]) {
  const exercises: any[] = [];

  const exerciseDataMap: Record<string, any> = {
    AEROBIC: aerobicExercises,
    BODYWEIGHT: bodyweightExercises,
    BOOTCAMP: bootcampExercises,
    CARDIO: cardioExercises,
    CROSSFIT: crossfitExercises,
    FUNCTIONAL: functionalExercises,
    HIIT: hiitExercises,
    STRENGTH: strengthExercises,
    SUSPENSION: suspensionExercises,
  };

  workoutTypes.forEach((workoutType) => {
    const workoutTypeKey = getEnumKeyByValue(WorkoutType, workoutType);
    if (!workoutTypeKey) {
      throw new Error(`Invalid workout type: ${workoutType}`);
    }

    const exerciseData = exerciseDataMap[workoutTypeKey];
    if (!exerciseData) {
      throw new Error(
        `No exercise data found for workout type: ${workoutType}`,
      );
    }

    exercises.push(...exerciseData.exercises);
  });

  return exercises;
}
