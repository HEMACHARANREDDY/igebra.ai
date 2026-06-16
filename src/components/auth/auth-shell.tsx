import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { MessageSquareText, ListChecks, Quote } from "lucide-react";

const highlights = [
  { icon: MessageSquareText, text: "Chat with any PDF, slide or note" },
  { icon: ListChecks, text: "Generate quizzes & track your progress" },
  { icon: Quote, text: "Every answer cites its source page" },
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary to-accent p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-20" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <Logo href="/" className="relative text-white [&_span]:text-white" />
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight">
            Your study materials, finally talking back.
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map((h) => (
              <li key={h.text} className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 backdrop-blur">
                  <h.icon className="h-5 w-5" />
                </span>
                <span className="text-[15px] text-white/90">{h.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/70">
          “LearnSphere cut my revision time in half before finals.” — A happy student
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-col px-5 py-8 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo href="/" className="lg:hidden" />
          <span className="hidden lg:block" />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-sm animate-fade-up">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
