import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { LoadingButton } from "@/components/ui/loading-button";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown, Copy, RefreshCw } from "lucide-react";
import { PasswordInput } from "@/auth/components/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import { CreateUserSchema, userSchemas } from "../schema";
import { userMutations } from "../queries";
import { useGeneratedPassword } from "../hooks";
import {
  ComboBox,
  ComboBoxContent,
  ComboBoxEmpty,
  ComboBoxGroup,
  ComboBoxInput,
  ComboBoxItem,
  ComboBoxList,
  ComboBoxTrigger,
} from "@/components/ui/combobox";
import { Badge } from "@/components/ui/badge";
import { RoleName, ROLES } from "@/api/const";
import { renderRole, RoleData } from "../helpers";

export const CreateUserSheet = (props: React.ComponentProps<typeof Sheet>) => {
  const onOpenChange = (open: boolean) => {
    form.reset();
    props.onOpenChange?.(open);
  };

  const form = useForm<CreateUserSchema>({
    resolver: zodResolver(userSchemas.createUserSchema),
    defaultValues: {
      usingGeneratedPassword: false,
      name: "",
      email: "",
      roles: ["user"],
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

  const { mutation: createUserMutation } =
    userMutations.useCreateUserMutation();

  const onSubmit = async (data: CreateUserSchema) => {
    const res = await createUserMutation.mutateAsync({
      body: {
        name: data.name,
        email: data.email,
        roles: data.roles,
        password: data.password,
      },
    });

    if (res.status === 200) {
      onOpenChange(false);
    }
  };

  return (
    <Sheet {...{ ...props, onOpenChange }}>
      <FormProvider {...form}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Создание пользователя</SheetTitle>
          </SheetHeader>

          <form
            id="edit-user-form"
            className="space-y-4 px-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              label="Имя"
              name="name"
              register={(field) => {
                return <Input {...field} />;
              }}
            />

            <FormField
              label="Email"
              name="email"
              register={(field) => {
                return <Input {...field} />;
              }}
            />

            <FormField
              label="Роли"
              name="roles"
              register={(field) => {
                return (
                  <ComboBox
                    value={new Set(field.value)}
                    onValueChange={(value) => field.onChange(Array.from(value))}
                  >
                    <ComboBoxTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="flex h-auto min-h-10 w-full flex-wrap justify-start px-3"
                      >
                        {field.value.map((role: RoleName, idx: number) => (
                          <Badge key={role + idx}>{renderRole(role)}</Badge>
                        ))}

                        {field.value.length === 0 && "Выберите роль"}
                        <ChevronsUpDown className="ml-auto opacity-50" />
                      </Button>
                    </ComboBoxTrigger>

                    <ComboBoxContent>
                      <ComboBoxInput placeholder="Поиск ролей..." />

                      <ComboBoxList>
                        <ComboBoxEmpty>Роль не найдена.</ComboBoxEmpty>
                        <ComboBoxGroup>
                          {Object.keys(ROLES).map((role, idx) => (
                            <ComboBoxItem
                              key={role + idx}
                              value={role}
                              keywords={[RoleData[role as RoleName]?.name]}
                            >
                              {renderRole(role)}
                            </ComboBoxItem>
                          ))}
                        </ComboBoxGroup>
                      </ComboBoxList>
                    </ComboBoxContent>
                  </ComboBox>
                );
              }}
            />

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
                  label="Пароль"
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
              showLoading={createUserMutation.isPending}
              type="submit"
              form="edit-user-form"
            >
              Сохранить
            </LoadingButton>
          </SheetFooter>
        </SheetContent>
      </FormProvider>
    </Sheet>
  );
};
