import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pill, Plus, Loader2, Trash2, ImageOff } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/hooks/use-auth";
import {
  createProduct,
  deleteProduct,
  getProductImageUrl,
  listProducts,
  type ProductRow,
} from "@/lib/products";

export const Route = createFileRoute("/produtos/")({
  head: () => ({
    meta: [
      { title: "Produtos Veterinários — Sociedade dos Criadores de Limoeiro" },
      {
        name: "description",
        content:
          "Linha completa de medicamentos, vacinas e suplementos para o manejo animal.",
      },
    ],
  }),
  component: ProdutosPage,
});

function ProdutosPage() {
  const { isAdmin } = useAuth();
  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: listProducts,
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide text-primary">
            Produtos Veterinários
          </h1>
          <p className="mt-2 max-w-2xl text-foreground/80">
            Conheça nossa linha de medicamentos, vacinas e suplementos. Clique em um produto para
            ver todas as informações.
          </p>
        </div>

        {isAdmin && <NewProductForm />}

        {isLoading ? (
          <div className="py-16 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !products || products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            Nenhum produto cadastrado ainda.
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} isAdmin={isAdmin} />
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}

function ProductCard({ product, isAdmin }: { product: ProductRow; isAdmin: boolean }) {
  const qc = useQueryClient();
  const { data: imgUrl } = useQuery({
    queryKey: ["product-img", product.id, product.image_path],
    queryFn: () => (product.image_path ? getProductImageUrl(product.image_path) : null),
    enabled: !!product.image_path,
  });

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Excluir o produto "${product.name}"?`)) return;
    try {
      await deleteProduct(product);
      toast.success("Produto excluído.");
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro.");
    }
  }

  return (
    <li className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <Link to="/produtos/$slug" params={{ slug: product.slug }} className="block">
        <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-cream/40">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain p-4 transition group-hover:scale-105"
            />
          ) : (
            <ImageOff className="h-12 w-12 text-muted-foreground/50" />
          )}
        </div>
        <div className="p-4">
          {product.category && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {product.category}
            </p>
          )}
          <h2 className="mt-1 font-display text-base font-bold uppercase text-foreground">
            {product.name}
          </h2>
          {product.short_description && (
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
              {product.short_description}
            </p>
          )}
        </div>
      </Link>
      {isAdmin && (
        <button
          onClick={handleDelete}
          aria-label="Excluir produto"
          className="absolute right-3 top-3 rounded-md bg-background/80 p-2 text-destructive opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}

function NewProductForm() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [indication, setIndication] = useState("");
  const [presentations, setPresentations] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!name.trim()) return toast.error("Informe o nome do produto.");
    setSaving(true);
    try {
      await createProduct({
        name: name.trim(),
        shortDescription,
        description,
        category,
        indication,
        presentations,
        image,
        userId: user.id,
      });
      toast.success("Produto cadastrado!");
      setName("");
      setShortDescription("");
      setDescription("");
      setCategory("");
      setIndication("");
      setPresentations("");
      setImage(null);
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro ao cadastrar.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mb-8 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary-dark"
      >
        <Plus className="h-4 w-4" /> Novo produto
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 grid gap-4 rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-card)] md:grid-cols-2"
    >
      <Field label="Nome do produto *">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: NexLaner"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
      <Field label="Categoria">
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Ex: Ectoparasiticidas"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
      <Field label="Indicação">
        <input
          value={indication}
          onChange={(e) => setIndication(e.target.value)}
          placeholder="Ex: Bovinos"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
      <Field label="Apresentações">
        <input
          value={presentations}
          onChange={(e) => setPresentations(e.target.value)}
          placeholder="Ex: Frasco 1L"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
      <Field label="Descrição curta (aparece no card)" className="md:col-span-2">
        <input
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Resumo de uma linha"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
      <Field label="Descrição completa" className="md:col-span-2">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="Detalhes, características, benefícios. Cada nova linha vira um parágrafo. Comece linhas com • para virar lista."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
      <Field label="Imagem do produto" className="md:col-span-2">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground"
        />
      </Field>
      <div className="md:col-span-2 flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary-dark disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pill className="h-4 w-4" />}
          Cadastrar produto
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-muted-foreground hover:underline"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}
