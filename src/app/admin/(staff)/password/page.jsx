import PasswordForm from "@/components/admin/PasswordForm";
import { requireStaffPage } from "@/server/auth/pages";

export const metadata = { title: "Смена пароля" };

export default async function PasswordPage() {
  await requireStaffPage();
  return <PasswordForm />;
}
