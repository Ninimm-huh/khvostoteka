"use server";

import { isAPIError } from "better-auth/api";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "../auth/auth";
import { requireAdmin } from "../auth/guard";
import { db } from "../db";
import { account, session, user } from "../db/auth-schema";
import type { ActionResult } from "../types";
import { fieldErrors } from "../validation/field-errors";
import {
  createStaffSchema,
  resetStaffPasswordSchema,
  staffBlockedSchema,
  staffIdSchema,
  type StaffInput,
} from "./schemas";

const adminRequired = { ok: false, errors: { form: "Требуются права администратора" } } as const;
const notFound = { ok: false, errors: { form: "Сотрудник не найден в вашем приюте" } } as const;

function staffInShelter(staffId: string, shelterId: number) {
  return and(eq(user.id, staffId), eq(user.shelterId, shelterId));
}

export async function createStaff(input: StaffInput): Promise<ActionResult<{ id: string }>> {
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return adminRequired;

  const result = createStaffSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: fieldErrors(result.error) };

  let staffId: string;
  try {
    const { user: staff } = await auth.api.createUser({
      headers: await headers(),
      body: { ...result.data, data: { shelterId: admin.shelterId } },
    });
    staffId = staff.id;
  } catch (error) {
    if (isAPIError(error) && error.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
      return { ok: false, errors: { email: "Аккаунт с таким email уже существует" } };
    }
    return { ok: false, errors: { form: "Не удалось создать сотрудника. Попробуйте ещё раз" } };
  }

  revalidatePath("/admin/staff");
  return { ok: true, data: { id: staffId } };
}

export async function resetStaffPassword(staffId: string, password: string): Promise<ActionResult<null>> {
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return adminRequired;

  const result = resetStaffPasswordSchema.safeParse({ staffId, password });
  if (!result.success) return { ok: false, errors: fieldErrors(result.error) };
  if (staffId === admin.userId) {
    return { ok: false, errors: { form: "Смените свой пароль в настройках аккаунта" } };
  }

  try {
    const { password: passwordService } = await auth.$context;
    const hashedPassword = await passwordService.hash(result.data.password);
    const updated = await db.transaction(async (tx) => {
      const [staff] = await tx.select({ id: user.id }).from(user)
        .where(staffInShelter(staffId, admin.shelterId)).for("update");
      if (!staff) return false;

      const [credential] = await tx.update(account).set({ password: hashedPassword })
        .where(and(eq(account.userId, staffId), eq(account.providerId, "credential")))
        .returning({ id: account.id });
      if (!credential) return false;

      await tx.delete(session).where(eq(session.userId, staffId));
      return true;
    });
    if (!updated) return notFound;
    return { ok: true, data: null };
  } catch {
    return { ok: false, errors: { form: "Не удалось сбросить пароль. Попробуйте ещё раз" } };
  }
}

export async function setStaffBlocked(staffId: string, blocked: boolean): Promise<ActionResult<null>> {
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return adminRequired;

  const result = staffBlockedSchema.safeParse({ staffId, blocked });
  if (!result.success) return { ok: false, errors: fieldErrors(result.error) };
  if (staffId === admin.userId) {
    return { ok: false, errors: { form: "Нельзя менять блокировку своего аккаунта" } };
  }

  try {
    const updated = await db.transaction(async (tx) => {
      const [staff] = await tx.update(user)
        .set({ banned: result.data.blocked, banReason: null, banExpires: null })
        .where(staffInShelter(staffId, admin.shelterId))
        .returning({ id: user.id });
      if (staff && result.data.blocked) {
        await tx.delete(session).where(eq(session.userId, staffId));
      }
      return staff;
    });
    if (!updated) return notFound;
  } catch {
    return { ok: false, errors: { form: "Не удалось изменить блокировку. Попробуйте ещё раз" } };
  }

  revalidatePath("/admin/staff");
  return { ok: true, data: null };
}

export async function deleteStaff(staffId: string): Promise<ActionResult<null>> {
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return adminRequired;

  const result = staffIdSchema.safeParse(staffId);
  if (!result.success) return { ok: false, errors: { staffId: result.error.issues[0].message } };
  if (staffId === admin.userId) {
    return { ok: false, errors: { form: "Нельзя удалить свой аккаунт" } };
  }

  try {
    const [deleted] = await db.delete(user).where(staffInShelter(staffId, admin.shelterId))
      .returning({ id: user.id });
    if (!deleted) return notFound;
  } catch {
    return { ok: false, errors: { form: "Не удалось удалить сотрудника. Попробуйте ещё раз" } };
  }

  revalidatePath("/admin/staff");
  return { ok: true, data: null };
}
