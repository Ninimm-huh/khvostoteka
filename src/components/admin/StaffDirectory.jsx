"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { createStaff, deleteStaff, resetStaffPassword, setStaffBlocked } from "@/server/staff/actions";
import { Button, Field, Modal, Notice, PageHeading } from "@/components/UI";

export default function StaffDirectory({ staff, currentUserId }) {
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  function open(type, employee = null) {
    setModal({ type, employee });
    setErrors({});
    setValues({ name: "", email: "", password: "" });
  }
  function change(event) {
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    setErrors((previous) => ({
      ...previous,
      [event.target.name]: "",
      submit: "",
    }));
  }
  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setErrors({});
    setNotice("");
    try {
      let result;
      let message;
      if (modal.type === "add") {
        result = await createStaff(values);
        message = "Сотрудник добавлен";
      } else if (modal.type === "reset") {
        result = await resetStaffPassword(modal.employee.id, values.password);
        message = "Пароль обновлён";
      } else if (modal.type === "delete") {
        result = await deleteStaff(modal.employee.id);
        message = "Сотрудник удалён";
      } else {
        result = await setStaffBlocked(modal.employee.id, !modal.employee.blocked);
        message = "Доступ изменён";
      }
      if (!result.ok) {
        setErrors(result.errors);
        return;
      }
      setNotice(message);
      setModal(null);
    } catch {
      setErrors({ form: "Не удалось изменить доступ сотрудника" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  const modalTitle =
    modal?.type === "add"
      ? "Добавить сотрудника"
      : modal?.type === "reset"
        ? "Сбросить пароль"
        : modal?.type === "delete"
          ? "Удалить сотрудника?"
          : modal?.employee.blocked
            ? "Разблокировать сотрудника?"
            : "Заблокировать сотрудника?";
  return (
    <>
      <PageHeading
        title="Сотрудники"
        action={
          <Button onClick={() => open("add")}>
            <Plus size={18} />
            Добавить сотрудника
          </Button>
        }
      >
        Доступ к кабинету приюта и управление сотрудниками.
      </PageHeading>
      {notice && <Notice>{notice}</Notice>}
      <div className="table-scroll">
        <table className="admin-table staff-table">
          <thead>
            <tr>
              {["Сотрудник", "Email", "Роль", "Доступ", "Действия"].map(
                (title) => (
                  <th key={title}>{title}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {staff.map((employee) => (
              <tr key={employee.id}>
                <td>
                  <strong>{employee.name}</strong>
                </td>
                <td>{employee.email}</td>
                <td>
                  {employee.role === "admin" ? "Администратор" : "Сотрудник"}
                </td>
                <td>
                  <span
                    className={`access-badge ${employee.blocked ? "blocked" : ""}`}
                  >
                    {employee.blocked ? "Заблокирован" : "Активен"}
                  </span>
                </td>
                <td>
                  {employee.id === currentUserId ? (
                    <span className="muted small">Это вы</span>
                  ) : (
                    <div className="table-actions">
                      <button
                        className="text-button"
                        onClick={() => open("reset", employee)}
                      >
                        Сбросить пароль
                      </button>
                      <button
                        className="danger-link"
                        onClick={() => open("block", employee)}
                      >
                        {employee.blocked ? "Разблокировать" : "Заблокировать"}
                      </button>
                      <button
                        className="danger-link"
                        onClick={() => open("delete", employee)}
                      >
                        Удалить
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal
          title={modalTitle}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          className="admin-modal"
        >
          <form onSubmit={submit} className="form-stack" noValidate>
            {errors.form && <Notice type="error">{errors.form}</Notice>}
            {modal.type === "add" && (
              <>
                <Field
                  label="Имя"
                  name="name"
                  value={values.name}
                  onChange={change}
                  error={errors.name}
                  placeholder="Имя и фамилия"
                  maxLength={80}
                />
                <Field
                  label="Email"
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={change}
                  error={errors.email}
                  placeholder="name@example.com"
                  autoComplete="off"
                />
              </>
            )}
            {["add", "reset"].includes(modal.type) ? (
              <>
                {modal.type === "reset" && (
                  <p className="muted">
                    Новый пароль для {modal.employee.name}.
                  </p>
                )}
                <Field
                  label="Новый пароль"
                  type="password"
                  name="password"
                  value={values.password}
                  onChange={change}
                  error={errors.password}
                  help="Не менее 8 символов"
                  autoComplete="new-password"
                />

              </>
            ) : (
              <p className="muted">
                {modal.employee.name}
                {modal.type === "delete"
                  ? " будет удалён из списка сотрудников и потеряет доступ к кабинету."
                  : modal.employee.blocked
                    ? " снова сможет входить в кабинет."
                    : " потеряет доступ к кабинету. Разблокировать сотрудника можно в этом же списке."}
              </p>
            )}
            <div className="modal-actions">
              <Button
                variant="secondary"
                onClick={() => setModal(null)}
                disabled={saving}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                variant={
                  ["block", "delete"].includes(modal.type)
                    ? "danger"
                    : "primary"
                }
                loading={saving}
              >
                {saving
                  ? "Сохраняем…"
                  : modal.type === "add"
                    ? "Добавить"
                    : modal.type === "reset"
                      ? "Сохранить пароль"
                      : modal.type === "delete"
                        ? "Удалить"
                        : modal.employee.blocked
                          ? "Разблокировать"
                          : "Заблокировать"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
