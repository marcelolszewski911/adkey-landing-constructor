import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import * as React from "react";

type Props = Omit<React.ComponentProps<"input">, "type">;

export const PasswordInput = (props: Props) => {
  const [type, setType] = React.useState<"password" | "text">("password");

  const toggleType = () => {
    setType((prev) => (prev === "password" ? "text" : "password"));
  };

  const disabled = React.useMemo(
    () => props.disabled || props.readOnly,
    [props.disabled, props.readOnly],
  );
  const showPassword = React.useMemo(() => type === "text", [type]);

  return (
    <div className="relative">
      <Input {...props} type={type} />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
        onClick={toggleType}
        disabled={disabled}
      >
        {showPassword && !disabled ? (
          <EyeIcon aria-hidden="true" />
        ) : (
          <EyeOffIcon aria-hidden="true" />
        )}

        <span className="sr-only">
          {showPassword ? "Hide password" : "Show password"}
        </span>
      </Button>
    </div>
  );
};
