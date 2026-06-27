import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trophy, Plus, Loader2, Image as ImageIcon, Trash2 } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/hooks/use-auth";
import {
  createExhibition,
  deleteExhibition,
  listExhibitions,
  type ExhibitionRow,
} from "@/lib/exhibitions";

export const Route = createFileRoute("/exposicoes/")({
  head: () => ({
    meta: [
      { title: "Exposições de Animais — Sociedade dos Criadores de Limoeiro" },
      {
        name: "description",
        content:
          "Edições das exposições agropecuárias promovidas pela Sociedade dos Criadores de Limoeiro.",
      },
    ],
  }),
  component: ExposicoesPage,
});

function ExposicoesPage() {
  const { isAdmin } = useAuth();
  const { data: editions, isLoading } = useQuery({
    queryKey: ["exhibitions"],
    queryFn: listExhibitions,
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide text-primary">
              Exposições de Animais
            </h1>
            <p className="mt-2 max-w-2xl text-foreground/80">
              Edições anuais da nossa exposição agropecuária. Selecione uma edição para ver as
              fotos.
            </p>
          </div>
        </div>

        {isAdmin && <NewEditionForm />}

        {isLoading ? (
          <div className="py-16 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !editions || editions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            Nenhuma edição cadastrada ainda.
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {editions.map((e) => (
              <EditionCard key={e.id} edition={e} isAdmin={isAdmin} />
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}

function EditionCard({ edition, isAdmin }: { edition: ExhibitionRow; isAdmin: boolean }) {
  const qc = useQueryClient();
  async function handleDelete() {
    if (!confirm(`Excluir a edição ${edition.year} e todas as fotos?`)) return;
    try {
      await deleteExhibition(edition.id);
      toast.success("Edição excluída.");
      qc.invalidateQueries({ queryKey: ["exhibitions"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro.");
    }
  }
  return (
    <li className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <Link
        to="/exposicoes/$year"
        params={{ year: String(edition.year) }}
        className="block p-6"
      >
        <div className="flex items-center gap-3">
          <Trophy className="h-8 w-8 text-primary" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Edição
            </p>
            <p className="font-display text-2xl font-bold text-primary">{edition.year}</p>
          </div>
        </div>
        <h2 className="mt-4 font-display text-lg font-bold uppercase text-foreground">
          {edition.title}
        </h2>
        {edition.description && (
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{edition.description}</p>
        )}
        <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
          <ImageIcon className="h-4 w-4" /> Ver fotos
        </span>
      </Link>
      {isAdmin && (
        <button
          onClick={handleDelete}
          aria-label="Excluir edição"
          className="absolute right-3 top-3 rounded-md bg-background/80 p-2 text-destructive opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}

function NewEditionForm() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [year, setYear] = useState(new Date().getFullYear());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!title.trim()) return toast.error("Informe o título.");
    setSaving(true);
    try {
      await createExhibition({ year, title: title.trim(), description, userId: user.id });
      toast.success("Edição criada!");
      setTitle("");
      setDescription("");
      qc.invalidateQueries({ queryKey: ["exhibitions"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 grid gap-3 rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-card)] md:grid-cols-[120px_1fr_auto]"
    >
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Ano
        </label>
        <input
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Título
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Exposição Agropecuária 2024"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <div className="flex items-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary-dark disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Nova edição
        </button>
      </div>
      <div className="md:col-span-3">
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Descrição (opcional)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </form>
  );
}
