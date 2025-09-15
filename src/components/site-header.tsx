import Link from "next/link";
import { UserProfile } from "@/components/auth/user-profile";
import { ModeToggle } from "./ui/mode-toggle";
import { Target } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          <Link
            href="/"
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
              <Target className="h-5 w-5" />
            </div>
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Momentum
            </span>
          </Link>
        </h1>
        <nav className="flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Inicio
          </Link>
          <Link
            href="/objectives"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Objetivos
          </Link>
          <Link
            href="/activities"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Actividades
          </Link>
          <UserProfile />
          <ModeToggle />
        </nav>
      </div>
    </header>
  );
}
