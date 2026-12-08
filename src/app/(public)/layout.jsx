import { getShelter } from "@/server/shelter/queries";
import PublicShell from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }) {
  const shelter = await getShelter();
  return <PublicShell shelter={shelter}>{children}</PublicShell>;
}
