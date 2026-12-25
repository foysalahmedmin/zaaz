"use client";

import RecordFormModal, {
  type TFormField,
  NAME_RULES,
} from "@/components/partials/RecordFormModal";
import { updateUser } from "@/services/user.service";
import type { TUser } from "@/types/user.type";

type UserFormModalProps = {
  user?: TUser | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (user?: TUser | null) => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  role: user?.role === "admin" ? ("admin" as const) : ("user" as const),
  status: user?.status ?? ("in-progress" as const),
  is_verified: user?.is_verified ?? false,
});

type TForm = ReturnType<typeof toForm>;

const UserFormModal = ({ user, isOpen, setIsOpen }: UserFormModalProps) => {
  const fields: TFormField<TForm>[] = [
    {
      name: "name",
      label: "Name",
      rules: {
        ...NAME_RULES,
        maxLength: { value: 50, message: "Use up to 50 characters" },
      },
    },
    {
      name: "email",
      label: "Email",
      rules: {
        pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
      },
    },
    {
      name: "role",
      label: "Role",
      type: "select",
      options: [
        ["user", "User"],
        ["admin", "Admin"],
      ],
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: [
        ["in-progress", "Active"],
        ["blocked", "Blocked"],
      ],
    },
    { name: "is_verified", label: "Email is verified", type: "checkbox" },
  ];

  return (
    <RecordFormModal
      noun="user"
      record={user}
      toForm={toForm}
      fields={fields}
      save={(data) => updateUser(user!._id, data)}
      queryKeys={["users"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default UserFormModal;
