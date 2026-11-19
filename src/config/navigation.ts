import {
  LayoutDashboard,
  Code2,
  BookOpen,
  Swords,
  Trophy,
  Flame,
  Users,
  Briefcase,
  PlusCircle,
  CreditCard,
  Building2,
  LucideIcon,
} from "lucide-react";

export interface NavItemConfig {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Array<"USER" | "COMPANY" | "ADMIN">;
  badgeSource?: "unreadCommunities" | "activeBattles" | "notifications";
  exactMatch?: boolean;
}

export const APP_NAVIGATION: NavItemConfig[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["USER"],
    exactMatch: true,
  },
  {
    label: "Practice",
    href: "/problems",
    icon: Code2,
    roles: ["USER"],
    exactMatch: false,
  },
  {
    label: "Study plans",
    href: "/study-plans",
    icon: BookOpen,
    roles: ["USER"],
    exactMatch: false,
  },
  {
    label: "Battle",
    href: "/battle",
    icon: Swords,
    roles: ["USER"],
    exactMatch: false,
  },
  {
    label: "Contests",
    href: "/contests",
    icon: Trophy,
    roles: ["USER"],
    exactMatch: false,
  },
  {
    label: "Leaderboard",
    href: "/leaderboard",
    icon: Flame,
    roles: ["USER"],
    exactMatch: true,
  },
  {
    label: "Communities",
    href: "/communities",
    icon: Users,
    roles: ["USER"],
    badgeSource: "unreadCommunities",
    exactMatch: false,
  },
  {
    label: "Jobs",
    href: "/opportunities",
    icon: Briefcase,
    roles: ["USER"],
    exactMatch: false,
  },
];

export const RECRUITER_NAVIGATION: NavItemConfig[] = [
  {
    label: "Overview",
    href: "/company/dashboard",
    icon: LayoutDashboard,
    roles: ["COMPANY"],
    exactMatch: true,
  },
  {
    label: "Challenges",
    href: "/company/challenges",
    icon: PlusCircle,
    roles: ["COMPANY"],
    exactMatch: false,
  },
  {
    label: "Candidates",
    href: "/company/candidates",
    icon: Users,
    roles: ["COMPANY"],
    exactMatch: false,
  },
  {
    label: "Billing & Credits",
    href: "/company/pricing",
    icon: CreditCard,
    roles: ["COMPANY"],
    exactMatch: false,
  },
  {
    label: "Company profile",
    href: "/company/profile",
    icon: Building2,
    roles: ["COMPANY"],
    exactMatch: false,
  },
];
