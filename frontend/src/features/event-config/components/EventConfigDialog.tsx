import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import EventConfigPanel from "./EventConfigPanel";

import { useSearchParams, useNavigate } from "react-router-dom";

export default function EventConfigDialog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isOpen = searchParams.get("dialog") === "event-config";

  const onClose = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("dialog");
    setSearchParams(newParams, { replace: true });
  };

  const handleSuccess = (createdEventId: string) => {
    onClose();
    navigate(`/profile/dashboard?eventId=${createdEventId}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-5xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Diseñador de Evento</DialogTitle>
          <DialogDescription>
            Configura el evento, categorías y sistemas de votación (barémos y
            criterios) en un solo lugar.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <EventConfigPanel onSuccess={handleSuccess} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
