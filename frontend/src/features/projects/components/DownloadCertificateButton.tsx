import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Award, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { certificatesApi } from "@/services/api";

interface Props {
  projectId: string;
  className?: string;
}

export default function DownloadCertificateButton({ projectId, className }: Props) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await certificatesApi.download(projectId);
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificado-${projectId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("No se pudo descargar el certificado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className={`gap-1.5 text-xs border-amber-500 text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950 ${className ?? ""}`}
      onClick={handleDownload}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Award className="h-3.5 w-3.5" />
      )}
      Descargar Certificado
    </Button>
  );
}
