import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  errors: string[];
  setErrors: (errors: string[]) => void;
};

export const TemplateErrorsDialog = (props: Props) => {
  return (
    <Dialog
      open={props.errors.length > 0}
      onOpenChange={() => props.setErrors([])}
    >
      <DialogContent className="max-h-[95%] overflow-auto">
        <DialogHeader>
          <DialogTitle>Ошибки при сохранении шаблона</DialogTitle>

          <DialogDescription asChild className="py-2">
            <ul>
              {props.errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"}>Закрыть</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
