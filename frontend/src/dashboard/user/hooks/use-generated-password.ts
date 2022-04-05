import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import React from "react";

type PasswordFields = {
  password: string;
  confirmPassword: string;
  usingGeneratedPassword?: boolean | undefined;
};

export const useGeneratedPassword = (
  setValue: (
    name: keyof PasswordFields,
    value: PasswordFields[keyof PasswordFields],
  ) => void,
  watch: (name: keyof PasswordFields) => PasswordFields[keyof PasswordFields],
) => {
  const generateStrongPassword = (length: number = 16) => {
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

    let password = "";

    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    return password;
  };

  const handleGenerateNewPassword = () => {
    const newPassword = generateStrongPassword();

    setValue("password", newPassword);
    setValue("confirmPassword", newPassword);

    setGeneratedPassword(newPassword);
  };

  const handleCopyPassword = () => {
    copyToClipboard(generatedPassword).then(() => {
      toast.success("Пароль скопирован");
    });
  };

  const [generatedPassword, setGeneratedPassword] = React.useState(
    generateStrongPassword(),
  );

  const usingGeneratedPassword = watch("usingGeneratedPassword");

  return {
    generatedPassword,
    handleGenerateNewPassword,
    handleCopyPassword,
    usingGeneratedPassword,
  };
};
