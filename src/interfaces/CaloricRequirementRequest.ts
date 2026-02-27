/**
 * Request to calculate caloric requirements for an individual.
 * Includes personal details such as age, gender, height, and weight.
 */
export interface CaloricRequirementRequest {
  age: number;
  gender: "male" | "female";
  height: number; // in cm
  weight: number; // in kg
}
