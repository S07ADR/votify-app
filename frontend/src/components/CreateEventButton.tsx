import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface CreateEventButtonProps {
  size?: "default" | "sm" | "lg";
  className?: string;
}

export default function CreateEventButton({ size = "default", className }: CreateEventButtonProps) {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const [, setSearchParams] = useSearchParams();

  const handleClick = () => {
    setSearchParams(isAuthenticated ? { dialog: "event-config" } : { auth: "login" });
  };

  return (
    <Button size={size} className={`bg-[#1a1a1a] hover:bg-black text-white gap-2 rounded-lg ${className ?? ""}`} onClick={handleClick}>
      <Plus className="h-4 w-4" />
      Crear Evento
    </Button>
  );
}
