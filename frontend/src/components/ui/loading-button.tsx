import { Button } from "@/components/ui/button";
import { LoaderCircle } from "lucide-react";
import React from "react";

type Props = React.ComponentProps<typeof Button> & {
  showLoading?: boolean;
};

export const LoadingButton = (props: Props) => {
  const { showLoading, ...rest } = props;

  return (
    <Button {...rest} disabled={showLoading}>
      {showLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}

      {props.children}
    </Button>
  );
};
