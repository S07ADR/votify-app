import { Outlet } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import AuthModal from "@/features/auth/components/AuthModal";
import EventConfigDialog from "@/features/event-config/components/EventConfigDialog";
import { Toaster } from "@/components/ui/sonner";

export default function Layout() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="w-full">
          <Outlet />
        </div>
      </main>
      <Toaster position="top-center" />
      <AuthModal />
      <EventConfigDialog />
    </div>
  );
}
