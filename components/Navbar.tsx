"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface NavLink {
  href: string;
  label: string;
}

function truncateEmail(value: string): string {
  if (value.length <= 20) return value;
  return `${value.slice(0, 17)}...`;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "";
  const isAdmin = Boolean(email && adminEmail && email.toLowerCase() === adminEmail.toLowerCase());

  const navLinks = useMemo<NavLink[]>(
    () => [
      { href: "/search", label: "Kampanyalar" },
      { href: "/sozlesme-analizi", label: "Hukuk Tarayıcı" },
      { href: "/", label: "Hesapla" },
      { href: "/karsilastir", label: "Kredi Karşılaştır" },
      { href: "/yatirim", label: "Yatırım Analizi" },
      { href: "/piyasa", label: "Piyasa Raporu" },
      { href: "/mahalle", label: "Mahalle Analizi" },
      { href: "/alarm", label: "🔔 Fiyat Alarmı" },
      { href: "/business", label: "İşletmeler" },
      { href: "/hakkinda", label: "Hakkında" }
    ],
    []
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!active) return;
      setEmail(user?.email ?? null);
      setAuthLoading(false);
    };

    void initAuth();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setEmail(session?.user?.email ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-[rgba(196,120,90,0.15)] bg-[rgba(245,240,232,0.92)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-[var(--font-playfair)] text-2xl font-semibold tracking-tight">
            <span className="text-dark">Emlak</span>
            <span className="text-clay">AI</span>
          </Link>

          <nav className="hidden items-center gap-5 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href as any}
                className="text-sm font-medium text-dark/85 transition hover:text-clay"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {authLoading ? <span className="text-sm text-dark/60">Oturum...</span> : null}

          {!authLoading && isAdmin ? (
            <Link href="/admin" className="rounded-full bg-clay px-3 py-1 text-xs font-semibold text-white">
              Admin
            </Link>
          ) : null}

          {!authLoading && !email ? (
            <Link
              href="/favorites"
              className="rounded-lg bg-clay px-4 py-2 text-sm font-medium text-white transition hover:bg-clay/90"
            >
              Giriş Yap
            </Link>
          ) : null}

          {!authLoading && email ? (
            <>
              <span className="max-w-[220px] truncate text-sm text-dark/80">{truncateEmail(email)}</span>
              <button
                onClick={() => void handleSignOut()}
                className="rounded-lg border border-dark px-3 py-2 text-sm font-medium text-dark transition hover:bg-dark hover:text-white"
              >
                Çıkış
              </button>
            </>
          ) : null}
        </div>

        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-clay/30 text-dark md:hidden"
          aria-label="Menüyü aç"
        >
          <span className="text-lg leading-none">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-[rgba(196,120,90,0.15)] bg-[rgba(245,240,232,0.98)] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link key={link.href + link.label} href={link.href as any} className="text-sm font-medium text-dark/90">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-clay/20 pt-4">
            {authLoading ? <p className="text-sm text-dark/70">Oturum kontrol ediliyor...</p> : null}

            {!authLoading && isAdmin ? (
              <div className="mb-3">
                <Link
                  href="/admin"
                  className="inline-flex rounded-full bg-clay px-3 py-1 text-xs font-semibold text-white"
                >
                  Admin
                </Link>
              </div>
            ) : null}

            {!authLoading && !email ? (
              <Link
                href="/favorites"
                className="inline-flex rounded-lg bg-clay px-4 py-2 text-sm font-medium text-white"
              >
                Giriş Yap
              </Link>
            ) : null}

            {!authLoading && email ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-dark/80">{truncateEmail(email)}</span>
                <button
                  onClick={() => void handleSignOut()}
                  className="rounded-lg border border-dark px-3 py-2 text-sm font-medium text-dark"
                >
                  Çıkış
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
