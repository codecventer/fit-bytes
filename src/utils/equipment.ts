import { WorkoutType } from "@/types/WorkoutType";
import equipmentData from "../../src/data/workout/workout_type_equipment.json";

/**
 * Returns required equipment grouped by each workout type
 *
 * @param workoutTypes - Array of workout types to get equipment for
 * @returns Array of objects, each containing workout type and its required equipment
 */
export function getEquipmentByWorkoutTypes(
  workoutTypes: WorkoutType[],
): { workout_type: string; required_equipment: string[] }[] {
  return workoutTypes.map((workoutType) => {
    const workoutTypeKey = workoutType.toLowerCase().replace(/ /g, "_");
    const equipment =
      equipmentData.workoutTypes[
        workoutTypeKey as keyof typeof equipmentData.workoutTypes
      ] || [];
    return {
      workout_type: workoutType,
      required_equipment: equipment,
    };
  });
}
