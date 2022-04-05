import { RoleName } from "@/api/const";
import { ShieldAlert, UserCog } from "lucide-react";

type RoleData = {
  icon: React.ReactNode;
  name: string;
};

export const RoleData: Record<RoleName, RoleData> = {
  user: {
    icon: <UserCog />,
    name: "Пользователь",
  },
  admin: {
    icon: <ShieldAlert />,
    name: "Администратор",
  },
};

export const renderRole = (roleName: string) => {
  if (!roleName) return null;

  if (!(roleName in RoleData)) {
    return null;
  }

  const { icon, name } = RoleData[roleName as RoleName];

  return (
    <>
      {icon}
      {name}
    </>
  );
};
