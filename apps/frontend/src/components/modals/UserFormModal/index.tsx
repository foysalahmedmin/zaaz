"use client";

import RecordFormModal, {
  type TFormField,
  NAME_RULES,
} from "@/components/partials/RecordFormModal";
import useUser from "@/hooks/states/useUser";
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
  role: user?.role ?? ("user" as const),
  status: user?.status ?? ("in-progress" as const),
  is_verified: user?.is_verified ?? false,
});

type TForm = ReturnType<typeof toForm>;

const UserFormModal = ({ user, isOpen, setIsOpen }: UserFormModalProps) => {
  const { user: me } = useUser();
  const isSuperAdmin = me.info?.role === "super-admin";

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
      isDisabled: !isSuperAdmin,
      helper: isSuperAdmin ? undefined : "Only a super admin can change it",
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
      save={({ role, ...data }) =>
        updateUser(
          user!._id,
          isSuperAdmin && role !== "super-admin" ? { ...data, role } : data,
        )
      }
      queryKeys={["users"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default UserFormModal;
