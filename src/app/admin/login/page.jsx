import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getStaffSession } from "@/server/auth/guard";

export const metadata = { title: "Вход в кабинет", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getStaffSession()) redirect("/admin");
  return <LoginForm />;
}
