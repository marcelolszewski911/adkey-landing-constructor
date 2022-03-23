import { cn } from "@/lib/utils";
import { LoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

type Props = {
  showLoader: boolean;
  className?: string;
};

export const Loader = (props: Props) => {
  return (
    <AnimatePresence>
      {props.showLoader && (
        <motion.div
          key="loader"
          className={cn(
            "fixed inset-0 bg-background flex items-center justify-center z-50",
            props.className,
          )}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <LoaderCircle className="h-12 w-12 animate-spin text-foreground" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
