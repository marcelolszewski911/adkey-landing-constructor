import * as React from "react";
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
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { LoadingButton } from "@/components/ui/loading-button";
import { EditUserSchema, userSchemas } from "../schema";
import { userMutations } from "../queries";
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
import { Button } from "@/components/ui/button";
import { ChevronsUpDown } from "lucide-react";
import { User } from "@/api/types";

export const EditUserSheet = (
  props: React.ComponentProps<typeof Sheet> & { user: User },
) => {
  const { user, ...rest } = props;

  const onOpenChange = (open: boolean) => {
    form.reset();
    rest.onOpenChange?.(open);
  };

  const form = useForm<EditUserSchema>({
    resolver: zodResolver(userSchemas.editUserSchema),
    defaultValues: {
      id: String(user.id),
      name: user.name,
      email: user.email,
      roles: user.roles.map((role) => role.name as RoleName),
    },
  });

  const { mutation: editUserMutation } = userMutations.useEditUserMutation();

  const onSubmit = async (data: EditUserSchema) => {
    const res = await editUserMutation.mutateAsync({
      params: { path: { id: String(user.id) } },
      body: { name: data.name, email: data.email, roles: data.roles },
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
            <SheetTitle>Редактирование пользователя</SheetTitle>
            <SheetDescription>
              Редактирование пользователя <strong>{user.name}</strong>
            </SheetDescription>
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
          </form>

          <SheetFooter className="mt-0">
            <LoadingButton
              showLoading={editUserMutation.isPending}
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
