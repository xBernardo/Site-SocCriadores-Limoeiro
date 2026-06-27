import { Link } from "@tanstack/react-router";
import { Menu, Phone, Mail, X, UserCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/logo.png";

const navItems = [
  { href: "/", label: "Início" },
  { href: "/#sobre", label: "Sobre Nós" },
  { href: "/#produtos", label: "Produtos Veterinários" },
  { href: "/exposicoes", label: "Exposição de Animais" },
  { href: "/#documentos", label: "Documentos Oficiais" },
  { href: "/#contato", label: "Contato" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadProfile(userId: string) {
      const { data } = await supabase
        .from("profiles")
        .select("first_name, last_name")
        .eq("id", userId)
        .maybeSingle();
      if (!active) return;
      const name = [data?.first_name, data?.last_name].filter(Boolean).join(" ").trim();
      setDisplayName(name || null);
    }
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) loadProfile(data.user.id);
      else setDisplayName(null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") setDisplayName(null);
      else if (session?.user) loadProfile(session.user.id);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img
              src={logo}
              alt="Brasão Sociedade dos Criadores de Limoeiro"
              width={64}
              height={64}
              className="h-14 w-14 shrink-0 rounded-full object-contain"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-base font-bold uppercase text-primary sm:text-lg">
                Sociedade dos
              </p>
              <p className="truncate font-display text-base font-bold uppercase text-primary sm:text-lg">
                Criadores de Limoeiro
              </p>
              <p className="hidden text-[10px] tracking-widest text-muted-foreground sm:block">
                TRADIÇÃO, QUALIDADE E DESENVOLVIMENTO
              </p>
            </div>
          </Link>

          <div className="hidden text-sm md:block">
            <div className="flex items-center gap-2 text-foreground">
              <Phone className="h-4 w-4 text-primary" />
              <span>(81) 99768-2617</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-foreground">
              <Mail className="h-4 w-4 text-primary" />
              <span>sclimoeiro@hotmail.com</span>
            </div>
          </div>

          <button
            aria-label="Abrir menu"
            className="rounded-md p-2 text-primary hover:bg-secondary lg:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <nav className="bg-primary text-primary-foreground">
        <div className="mx-auto hidden max-w-7xl items-center justify-between gap-2 px-6 lg:flex">
          <ul className="flex flex-wrap items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="block px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-primary-dark"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="px-4 py-3 text-xs font-semibold uppercase tracking-wider opacity-80 hover:opacity-100"
            >
              Área do Usuário
            </Link>
            {displayName && (
              <span className="flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium">
                <UserCircle2 className="h-4 w-4" />
                {displayName}
              </span>
            )}
          </div>
        </div>

        {open && (
          <ul className="flex flex-col px-4 py-2 lg:hidden">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm font-semibold uppercase tracking-wider"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="block py-2 text-sm font-semibold uppercase tracking-wider opacity-80"
              >
                Área do Usuário
              </Link>
            </li>
            {displayName && (
              <li className="flex items-center gap-1.5 py-2 text-sm font-medium">
                <UserCircle2 className="h-4 w-4" />
                {displayName}
              </li>
            )}
          </ul>
        )}
      </nav>
    </header>
  );
}
