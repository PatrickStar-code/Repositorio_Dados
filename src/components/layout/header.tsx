"use client";

import { useEffect, useState } from "react";
import { useNav } from "@/store/nav";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Menu,
  Search,
  ShieldCheck,
  LogOut,
  Moon,
  Sun,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "next-themes";
import type { Category } from "@/lib/types";

function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    api.categories().then((r) => setCategories(r.categories));
  }, []);
  return categories;
}

function BreadcrumbTitle() {
  const { view } = useNav();
  const categories = useCategories();

  if (view.name === "dashboard") return "Painel";
  if (view.name === "projects") {
    if ("category" in view && view.category) {
      const c = categories.find((x) => x.slug === view.category);
      return c ? c.name : "Projetos";
    }
    return "Projetos";
  }
  if (view.name === "project") return "Detalhes";
  if (view.name === "admin") return "Admin";
  if (view.name === "admin-login") return "Acesso";
  return "PatrickData";
}

export function Header() {
  const { go, setMobileSidebarOpen, view } = useNav();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    api.session().then((r) => setAuthed(r.authenticated));
  }, [view]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    go({ name: "projects", search: search.trim() || undefined });
  };

  return (
    <header className="top sticky top-0 z-40 flex items-center gap-4 px-4 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setMobileSidebarOpen(true)}
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="crumb flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">PatrickData</span>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
        <span className="font-semibold text-foreground">
          <BreadcrumbTitle />
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2 mt-2">
        <form onSubmit={onSearch} className="search hidden md:flex relative">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sondar projetos, tags, tecnologias..."
            className="h-9 bg-background border border-input rounded-lg pl-3 pr-10 py-2 text-sm min-w-[230px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent shadow-sm"
          />
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground/70" />
          </div>
        </form>

        <Button
          variant="ghost"
          size="icon"
          className="icon-btn"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Alternar tema"
        >
          {mounted && theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>

        {authed ? (
          <span className="chip-user" onClick={() => {}}>
            ● admin
          </span>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => go({ name: "admin" })}
            className="gap-2 border-primary/30 text-primary hover:bg-primary/10 font-medium"
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Admin</span>
          </Button>
        )}
      </div>
    </header>
  );
}
