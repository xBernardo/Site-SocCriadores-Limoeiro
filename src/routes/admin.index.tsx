import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, Loader2, Trash2, FileText, LogOut } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  deleteDocument,
  formatBytes,
  listDocuments,
  uploadDocument,
  type DocumentRow,
} from "@/lib/documents";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Painel Administrativo — SCL" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { session, user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth" });
  }, [loading, session, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-primary">
              Painel Administrativo
            </h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/" });
              }}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-secondary"
            >
              <LogOut className="h-4 w-4" /> Sair
            </button>
          </div>
        </div>

        {loading ? (
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        ) : !isAdmin ? (
          <div className="rounded-xl border border-border bg-card p-8 text-sm">
            <p className="font-semibold">Bem-vindo(a) à sua área de usuário!</p>
            <p className="mt-2 text-muted-foreground">
              Você está cadastrado(a) como usuário da Sociedade dos Criadores de Limoeiro.
              Aproveite para acompanhar os documentos e as exposições publicadas no site.
            </p>
            <Link
              to="/"
              className="mt-4 inline-block text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
            >
              ← Voltar para o site
            </Link>
          </div>
        ) : (
          <AdminContent userId={user!.id} />
        )}
      </main>
      <Footer />
    </div>
  );
}

function AdminContent({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const { data: docs } = useQuery({ queryKey: ["documents"], queryFn: listDocuments });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
    onDrop: (accepted) => {
      const f = accepted[0];
      if (f) {
        setFile(f);
        if (!title) setTitle(f.name.replace(/\.pdf$/i, ""));
      }
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return toast.error("Selecione um PDF.");
    if (!title.trim()) return toast.error("Informe o título.");
    setUploading(true);
    try {
      await uploadDocument({ title: title.trim(), description, file, userId });
      toast.success("Documento publicado!");
      setTitle("");
      setDescription("");
      setFile(null);
      qc.invalidateQueries({ queryKey: ["documents"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro no upload.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(d: DocumentRow) {
    if (!confirm(`Excluir "${d.title}"?`)) return;
    try {
      await deleteDocument(d);
      toast.success("Excluído.");
      qc.invalidateQueries({ queryKey: ["documents"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro.");
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <h2 className="font-display text-lg font-bold uppercase tracking-wide text-primary">
          Enviar PDF
        </h2>

        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition ${
            isDragActive ? "border-primary bg-accent" : "border-border hover:border-primary"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto h-8 w-8 text-primary" />
          {file ? (
            <p className="mt-3 text-sm font-semibold text-foreground">{file.name}</p>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Arraste um PDF aqui ou clique para selecionar (máx. 20MB)
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Título
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            placeholder="Ex: Edital de Chamamento 01/2024"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Descrição (opcional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-primary-foreground transition hover:bg-primary-dark disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Publicar documento
        </button>
      </form>

      <div>
        <h2 className="mb-4 font-display text-lg font-bold uppercase tracking-wide text-primary">
          Documentos publicados
        </h2>
        <ul className="divide-y divide-border rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
          {(docs ?? []).map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-4 py-3">
              <FileText className="h-5 w-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.title}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(d.created_at).toLocaleDateString("pt-BR")} · {formatBytes(d.file_size)}
                </p>
              </div>
              <button
                onClick={() => handleDelete(d)}
                className="rounded-md p-2 text-destructive hover:bg-destructive/10"
                aria-label="Excluir"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          {docs && docs.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              Nenhum documento ainda.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
