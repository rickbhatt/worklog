import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { AlertDialogBoxProps } from "type";

const AlertDialogBox = ({
  open,
  onOpenChange,
  title = "Are you absolutely sure?",
  description = "This action cannot be undone.",
  cancelText = "Cancel",
  actionText = "Continue",
  destructive = false,
  onAction,
}: AlertDialogBoxProps) => {
  const handleAction = () => {
    onAction?.();
    onOpenChange(false);
  };
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader className="gap-[9px]">
          <AlertDialogTitle className="text-left">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-left">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row gap-3.5 pr-[3px]">
          <Button
            variant="tertiary"
            size="dialog"
            className="flex-1 basis-0"
            onPress={() => onOpenChange(false)}
          >
            <Text>{cancelText}</Text>
          </Button>
          <Button
            variant={destructive ? "destructive" : "primary"}
            size="dialog"
            className="flex-1 basis-0"
            onPress={handleAction}
          >
            <Text>{actionText}</Text>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertDialogBox;
