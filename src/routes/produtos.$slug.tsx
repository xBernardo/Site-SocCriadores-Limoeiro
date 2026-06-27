import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ImageOff, Loader2 } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getProductBySlug, getProductImageUrl } from "@/lib/products";

export const Route = createFileRoute("/produtos/$slug")({
  component: ProductDetailPage,
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <p className="text-destructive">{error.message}</p>
      </main>
      <Footer />
    </div>
  ),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-primary">Produto não encontrado</h1>
        <Link to="/produtos" className="mt-4 inline-block text-primary hover:underline">
          Voltar aos produtos
        </Link>
      </main>
      <Footer />
    </div>
  ),
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const p = await getProductBySlug(slug);
      if (!p) throw notFound();
      return p;
    },
  });

  const { data: imgUrl } = useQuery({
    queryKey: ["product-img", product?.id, product?.image_path],
    queryFn: () =>
      product?.image_path ? getProductImageUrl(product.image_path) : null,
    enabled: !!product?.image_path,
  });

  if (isLoading || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-7xl px-6 py-16 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  const descriptionParagraphs = (product.description ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const bullets = descriptionParagraphs.filter((l) => /^[•\-*]/.test(l));
  const paragraphs = descriptionParagraphs.filter((l) => !/^[•\-*]/.test(l));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <Link
          to="/produtos"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar aos produtos
        </Link>

        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-cream/40 shadow-[var(--shadow-card)]">
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={product.name}
                className="h-full w-full object-contain p-8"
              />
            ) : (
              <ImageOff className="h-20 w-20 text-muted-foreground/40" />
            )}
          </div>

          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-primary md:text-5xl">
              {product.name}
            </h1>
            {product.short_description && (
              <p className="mt-4 text-lg text-foreground/80">{product.short_description}</p>
            )}

            {paragraphs.length > 0 && (
              <div className="mt-6 space-y-3 text-foreground/80">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {bullets.length > 0 && (
              <ul className="mt-6 space-y-2">
                {bullets.map((b, i) => (
                  <li key={i} className="flex gap-2 text-foreground/80">
                    <span className="text-primary">•</span>
                    <span>{b.replace(/^[•\-*]\s*/, "")}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {product.category && (
                <InfoBlock label="Categoria" value={product.category} />
              )}
              {product.indication && (
                <InfoBlock label="Indicação" value={product.indication} />
              )}
              {product.presentations && (
                <InfoBlock
                  label="Apresentações"
                  value={product.presentations}
                  className="sm:col-span-2"
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function InfoBlock({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <span className="mt-2 inline-flex rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
        {value}
      </span>
    </div>
  );
}
