import { revalidatePath } from "next/cache";

export function revalidateAnimal(animalId: number) {
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  revalidatePath("/animals");
  revalidatePath(`/animals/${animalId}`);
}
