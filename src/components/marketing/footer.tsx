import { Logo } from "@/components/ui/logo";

const groups = [
  { title: "Product", items: ["Features", "AI Chat", "Quizzes", "Pricing"] },
  { title: "Resources", items: ["Documentation", "Guides", "Blog", "Changelog"] },
  { title: "Company", items: ["About", "Careers", "Privacy", "Contact"] },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Turn static study materials into an interactive AI tutor. Learn faster, retain more, stay engaged.
          </p>
        </div>
        {groups.map((g) => (
          <div key={g.title}>
            <h4 className="text-sm font-semibold">{g.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {g.items.map((i) => (
                <li key={i}>
                  <a href="#" className="text-sm text-muted transition-colors hover:text-foreground">
                    {i}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-sm text-muted sm:flex-row sm:px-8">
          <span>© {new Date().getFullYear()} LearnSphere AI. Built for learners.</span>
          <span>Personalized Education · AI-Powered Learning</span>
        </div>
      </div>
    </footer>
  );
}
