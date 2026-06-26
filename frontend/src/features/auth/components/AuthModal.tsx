import { useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import Login from "@/pages/Login";
import Register from "@/pages/Register";

export default function AuthModal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const authType = searchParams.get("auth");
  const isOpen = authType === "login" || authType === "register";

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("auth");
      setSearchParams(newParams, { replace: true });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-7xl min-w-[1150px] p-0 overflow-hidden border-none bg-transparent shadow-2xl rounded-2xl">
        <DialogTitle className="sr-only">Autenticación</DialogTitle>
        <DialogDescription className="sr-only">
          Inicia sesión o regístrate en Votify
        </DialogDescription>

        {authType === "login" && <Login />}
        {authType === "register" && <Register />}
      </DialogContent>
    </Dialog>
  );
}
