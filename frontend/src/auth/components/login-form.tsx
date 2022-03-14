import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../schema/login-schema";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "../hooks/use-auth";
import { PasswordInput } from "./password-input";
import { LoadingButton } from "@/components/ui/loading-button";
import { UserLoginBody } from "@/api/types";

export const LoginForm = () => {
  const form = useForm<UserLoginBody>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { loginMutation } = useAuth();

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit((data) =>
          loginMutation.mutateAsync({ body: data }),
        )}
        className="max-w-lg w-full"
      >
        <Card>
          <CardHeader>
            <CardTitle>Аутентификация</CardTitle>
            <CardDescription>
              Пожалуйста, введите свои учетные данные для входа
            </CardDescription>
          </CardHeader>

          <CardContent className={"space-y-4"}>
            <FormField
              name="email"
              label="Электронная почта"
              register={(field) => (
                <Input
                  placeholder="email@example.com"
                  {...field}
                  type="email"
                />
              )}
            />

            <FormField
              name="password"
              label="Пароль"
              register={(field) => (
                <PasswordInput placeholder="password" {...field} />
              )}
            />
          </CardContent>

          <CardFooter>
            <LoadingButton
              showLoading={form.formState.isSubmitting}
              type="submit"
              className={"ml-auto"}
            >
              Войти
            </LoadingButton>
          </CardFooter>
        </Card>
      </form>
    </FormProvider>
  );
};
