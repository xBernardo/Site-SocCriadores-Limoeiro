import { useQuery } from "@tanstack/react-query";
import { FileText, Download, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { listDocuments, getDownloadUrl } from "@/lib/documents";
import { useState } from "react";

export function DocumentsList({ limit }: { limit?: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: listDocuments,
  });
  const [busyId, setBusyId] = useState<string | null>(null);

  const docs = limit ? data?.slice(0, limit) : data;

  async function handleDownload(id: string, path: string) {
    setBusyId(id);
    try {
      const url = await getDownloadUrl(path);
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setBusyId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Carregando documentos…
      </div>
    );
  }

  if (!docs || docs.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-muted/40 p-8 text-center text-sm text-muted-foreground">
        Nenhum documento publicado ainda.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-card shadow-[var(--shadow-card)]">
      {docs.map((d) => (
        <li
          key={d.id}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-6 sm:px-6"
        >
          <FileText className="hidden h-6 w-6 shrink-0 text-primary sm:block" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{d.title}</p>
            {d.description && (
              <p className="truncate text-xs text-muted-foreground">{d.description}</p>
            )}
          </div>
          <span className="hidden text-xs text-muted-foreground sm:block">
            {new Date(d.created_at).toLocaleDateString("pt-BR")}
          </span>
          <button
            onClick={() => handleDownload(d.id, d.file_path)}
            disabled={busyId === d.id}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition hover:bg-primary-dark disabled:opacity-60"
          >
            {busyId === d.id ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Download
          </button>
        </li>
      ))}
      {limit && data && data.length > limit && (
        <li className="px-6 py-4 text-sm">
          <Link to="/documentos" className="font-semibold text-primary hover:underline">
            Ver todos os documentos →
          </Link>
        </li>
      )}
    </ul>
  );
}
