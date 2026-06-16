import {
  LayoutDashboard,
  FileText,
  MessageSquareText,
  FileStack,
  ListChecks,
  Search,
  TrendingUp,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const mainNav: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Documents", href: "/dashboard/documents", icon: FileText },
  { label: "AI Chat", href: "/dashboard/chat", icon: MessageSquareText },
  { label: "Summaries", href: "/dashboard/summaries", icon: FileStack },
  { label: "Quizzes", href: "/dashboard/quiz", icon: ListChecks },
  { label: "Smart Search", href: "/dashboard/search", icon: Search },
];

export const insightsNav: NavItem[] = [
  { label: "Progress", href: "/dashboard/progress", icon: TrendingUp },
  { label: "Recommendations", href: "/dashboard/recommendations", icon: Sparkles },
];
