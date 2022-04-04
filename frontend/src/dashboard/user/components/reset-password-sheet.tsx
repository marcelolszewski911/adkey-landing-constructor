import * as React from "react";
import { Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { PasswordInput } from "@/auth/components/password-input";
import { LoadingButton } from "@/components/ui/loading-button";
import { ResetPasswordSchema, userSchemas } from "../schema";
import { userMutations } from "../queries";
import { useGeneratedPassword } from "../hooks";
import { User } from "@/api/types";

export const ResetPasswordSheet = (
  props: React.ComponentProps<typeof Sheet> & { user: User },
) => {
  const { user, ...rest } = props;

  const onOpenChange = (open: boolean) => {
    form.reset();
    rest.onOpenChange?.(open);
  };

  const form = useForm<ResetPasswordSchema>({
    resolver: zodResolver(userSchemas.resetPasswordSchema),
    defaultValues: {
      id: String(user.id),
      usingGeneratedPassword: false,
      password: "",
      confirmPassword: "",
    },
  });

  const {
    generatedPassword,
    handleGenerateNewPassword,
    handleCopyPassword,
    usingGeneratedPassword,
  } = useGeneratedPassword(form.setValue, form.watch);

  const { mutation: changePasswordMutation } =
    userMutations.useChangePasswordMutation();

  const onSubmit = async (data: ResetPasswordSchema) => {
    const res = await changePasswordMutation.mutateAsync({
      params: { path: { id: String(user.id) } },
      body: { new_password: data.password },
    });

    if (res.status === 200) {
      onOpenChange(false);
    }
  };

  return (
    <Sheet {...{ ...rest, onOpenChange }}>
      <FormProvider {...form}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Сброс пароля</SheetTitle>
            <SheetDescription>
              Сброс пароля для пользователя <strong>{user.name}</strong>
            </SheetDescription>
          </SheetHeader>

          <form
            id="reset-password-form"
            className="space-y-4 px-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            {usingGeneratedPassword && (
              <div className="space-y-2">
                <FormField
                  label="Пароль"
                  name="password"
                  register={() => (
                    <div className="flex items-center space-x-2">
                      <Input
                        type="text"
                        value={generatedPassword}
                        readOnly
                        className="font-mono"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleCopyPassword}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleGenerateNewPassword}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                />
              </div>
            )}

            {!usingGeneratedPassword && (
              <>
                <FormField
                  label="Новый пароль"
                  name="password"
                  register={(field) => {
                    return <PasswordInput {...field} />;
                  }}
                />

                <FormField
                  label="Подтвердите пароль"
                  name="confirmPassword"
                  register={(field) => {
                    return <PasswordInput {...field} />;
                  }}
                />
              </>
            )}

            <FormField
              label="Использовать сгенерированный пароль"
              name="usingGeneratedPassword"
              labelPosition="afterControl"
              className="flex gap-2"
              register={(field) => {
                return (
                  <Checkbox
                    className={"inline-flex translate-y-[2px]"}
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      field.onChange(checked);

                      if (!checked) {
                        form.setValue("password", "");
                        form.setValue("confirmPassword", "");

                        return;
                      }

                      handleGenerateNewPassword();
                    }}
                  />
                );
              }}
            />
          </form>

          <SheetFooter className="mt-0">
            <LoadingButton
              showLoading={changePasswordMutation.isPending}
              type="submit"
              form="reset-password-form"
            >
              Сохранить
            </LoadingButton>
          </SheetFooter>
        </SheetContent>
      </FormProvider>
    </Sheet>
  );
};
