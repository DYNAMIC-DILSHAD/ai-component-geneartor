import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import SyntaxHighlighter from "react-syntax-highlighter";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
function ViewCodeBlock({ children, code }: any) {
  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(code);
    toast.success("Code Copied!");
  };

  return (
    <Dialog>
      <DialogTrigger>{children}</DialogTrigger>
      <DialogContent className="min-w-7xl max-h-[600px] overflow-auto">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              Source Code
              <Button onClick={handleCopyCode}>
                {" "}
                <Copy />
              </Button>
            </div>
          </DialogTitle>
          <DialogDescription>
            <div>
              {" "}
              <SyntaxHighlighter>{code}</SyntaxHighlighter>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export default ViewCodeBlock;
