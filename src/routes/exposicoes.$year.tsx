import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Upload, Trash2 } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/hooks/use-auth";
import {
  deletePhoto,
  getExhibitionByYear,
  getPhotoUrl,
  listPhotos,
  uploadPhoto,
  type ExhibitionPhotoRow,
} from "@/lib/exhibitions";

export const Route = createFileRoute("/exposicoes/$year")({
  head: ({ params }) => ({
    meta: [
      { title: `Exposição ${params.year} — Sociedade dos Criadores de Limoeiro` },
      {
        name: "description",
        content: `Galeria de fotos da edição ${params.year} da exposição agropecuária.`,
      },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-destructive">{error.message}</div>
  ),
  notFoundComponent: () => (
    <div className="p-8 text-center">
      Edição não encontrada.{" "}
      <Link to="/exposicoes" className="text-primary underline">
        Voltar
      </Link>
    </div>
  ),
  component: EditionPage,
});

function EditionPage() {
  const { year } = Route.useParams();
  const yearNum = Number(year);
  const { isAdmin } = useAuth();

  const { data: edition, isLoading } = useQuery({
    queryKey: ["exhibition", yearNum],
    queryFn: async () => {
      const e = await getExhibitionByYear(yearNum);
      if (!e) throw notFound();
      return e;
    },
  });

  const { data: photos } = useQuery({
    queryKey: ["exhibition-photos", edition?.id],
    queryFn: () => listPhotos(edition!.id),
    enabled: !!edition,
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <Link
          to="/exposicoes"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para edições
        </Link>

        {isLoading || !edition ? (
          <Loader2 className="mx-auto mt-12 h-6 w-6 animate-spin text-primary" />
        ) : (
          <>
            <header className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Edição {edition.year}
              </p>
              <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide text-primary">
                {edition.title}
              </h1>
              {edition.description && (
                <p className="mt-3 max-w-3xl text-foreground/80">{edition.description}</p>
              )}
            </header>

            {isAdmin && <PhotoUploader exhibitionId={edition.id} />}

            {!photos || photos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
                Nenhuma foto publicada ainda.
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((p) => (
                  <PhotoCard key={p.id} photo={p} isAdmin={isAdmin} />
                ))}
              </ul>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function PhotoCard({ photo, isAdmin }: { photo: ExhibitionPhotoRow; isAdmin: boolean }) {
  const qc = useQueryClient();
  const { data: url } = useQuery({
    queryKey: ["photo-url", photo.file_path],
    queryFn: () => getPhotoUrl(photo.file_path),
    staleTime: 30 * 60 * 1000,
  });

  async function handleDelete() {
    if (!confirm("Excluir esta foto?")) return;
    try {
      await deletePhoto(photo);
      toast.success("Foto excluída.");
      qc.invalidateQueries({ queryKey: ["exhibition-photos", photo.exhibition_id] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro.");
    }
  }

  return (
    <li className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted shadow-[var(--shadow-card)]">
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          <img
            src={url}
            alt={photo.caption ?? "Foto da exposição"}
            loading="lazy"
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        </a>
      ) : (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}
      {photo.caption && (
        <p className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent p-2 text-xs text-white">
          {photo.caption}
        </p>
      )}
      {isAdmin && (
        <button
          onClick={handleDelete}
          aria-label="Excluir foto"
          className="absolute right-2 top-2 rounded-md bg-background/80 p-1.5 text-destructive opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}

function PhotoUploader({ exhibitionId }: { exhibitionId: string }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    multiple: true,
    maxSize: 10 * 1024 * 1024,
    onDrop: async (files) => {
      if (!user || files.length === 0) return;
      setUploading(true);
      setProgress({ done: 0, total: files.length });
      let ok = 0;
      for (let i = 0; i < files.length; i++) {
        try {
          await uploadPhoto({ exhibitionId, file: files[i], userId: user.id });
          ok++;
        } catch (err: unknown) {
          toast.error(err instanceof Error ? err.message : "Falha no upload.");
        }
        setProgress({ done: i + 1, total: files.length });
      }
      setUploading(false);
      setProgress(null);
      if (ok) toast.success(`${ok} foto(s) enviada(s).`);
      qc.invalidateQueries({ queryKey: ["exhibition-photos", exhibitionId] });
    },
  });

  return (
    <div
      {...getRootProps()}
      className={`mb-8 cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
        isDragActive ? "border-primary bg-accent" : "border-border hover:border-primary"
      }`}
    >
      <input {...getInputProps()} />
      {uploading ? (
        <div className="flex items-center justify-center gap-2 text-sm text-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          Enviando {progress?.done}/{progress?.total}…
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <Upload className="h-8 w-8 text-primary" />
          <p className="text-sm font-semibold">Arraste fotos aqui ou clique para selecionar</p>
          <p className="text-xs text-muted-foreground">JPG, PNG ou WEBP até 10MB cada</p>
        </div>
      )}
    </div>
  );
}
