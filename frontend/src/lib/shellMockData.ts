// Mock Data Adapter for CodeQuest Persistent Shell
// Provides fallback state for communities, channels, voice channels, and presence

export type PresenceStatus = "online" | "idle" | "battle" | "voice" | "offline";

export interface ShellUser {
  id: string;
  username: string;
  avatarUrl?: string;
  role: "USER" | "COMPANY";
  status: PresenceStatus;
  activity?: string;
  rating?: number;
  rankTitle?: string;
}

export interface ShellChannel {
  id: string;
  name: string;
  type: "text" | "voice";
  unreadCount?: number;
  voiceParticipants?: string[]; // usernames
}

export interface ShellCommunity {
  id: string;
  name: string;
  slug: string;
  iconText: string;
  iconKey?: string;
  accentColor: string;
  memberCount?: number;
  unreadCount?: number;
  channels: ShellChannel[];
}

export const MOCK_COMMUNITIES: ShellCommunity[] = [
  {
    id: "guild-codequest",
    name: "CodeQuest Official",
    slug: "codequest-official",
    iconText: "CQ",
    accentColor: "#00C8E5",
    channels: [
      { id: "c-gen", name: "general", type: "text", unreadCount: 0 },
      { id: "c-algo", name: "algorithms", type: "text", unreadCount: 2 },
      { id: "c-duels", name: "1v1-duels", type: "text", unreadCount: 0 },
      { id: "v-lounge", name: "Lounge", type: "voice", voiceParticipants: ["dev_zenith", "nova_9"] },
      { id: "v-pair1", name: "Pair-Room-1", type: "voice", voiceParticipants: [] },
    ],
  },
  {
    id: "guild-algo",
    name: "Algorithms Guild",
    slug: "algorithms-guild",
    iconText: "AG",
    accentColor: "#FBBF24",
    channels: [
      { id: "c-dp", name: "dynamic-programming", type: "text", unreadCount: 0 },
      { id: "c-trees", name: "graph-and-trees", type: "text", unreadCount: 5 },
      { id: "v-study", name: "Study Room", type: "voice", voiceParticipants: [] },
    ],
  },
  {
    id: "guild-faang",
    name: "FAANG Interview Prep",
    slug: "faang-interview-prep",
    iconText: "FP",
    accentColor: "#C084FC",
    channels: [
      { id: "c-mock", name: "mock-interviews", type: "text", unreadCount: 0 },
      { id: "c-systems", name: "system-design", type: "text", unreadCount: 0 },
      { id: "v-interview", name: "Interview Stage", type: "voice", voiceParticipants: [] },
    ],
  },
];

export const MOCK_MEMBERS: ShellUser[] = [
  {
    id: "u1",
    username: "alex_coder",
    role: "USER",
    status: "online",
    activity: "Solving Two Sum",
    rating: 1850,
    rankTitle: "Diamond",
  },
  {
    id: "u2",
    username: "dev_zenith",
    role: "USER",
    status: "voice",
    activity: "In #Lounge",
    rating: 1820,
    rankTitle: "Platinum",
  },
  {
    id: "u3",
    username: "cipher_king",
    role: "USER",
    status: "battle",
    activity: "1v1 Duel vs neo_coder",
    rating: 1910,
    rankTitle: "Diamond",
  },
  {
    id: "u4",
    username: "sarah_recruiter",
    role: "COMPANY",
    status: "online",
    activity: "FinScale Talent Acquisition",
    rating: 1450,
    rankTitle: "Silver",
  },
  {
    id: "u5",
    username: "nova_9",
    role: "USER",
    status: "idle",
    activity: "Away for 15m",
    rating: 1680,
    rankTitle: "Gold",
  },
  {
    id: "u6",
    username: "neo_coder",
    role: "USER",
    status: "offline",
    activity: "Last seen 2h ago",
    rating: 1540,
    rankTitle: "Gold",
  },
];

export const MOCK_FRIENDS = [
  { id: "f1", username: "dev_zenith", status: "voice" as PresenceStatus, activity: "In #Lounge" },
  { id: "f2", username: "cipher_king", status: "battle" as PresenceStatus, activity: "In 1v1 Arena" },
  { id: "f3", username: "sarah_recruiter", status: "online" as PresenceStatus, activity: "Recruiting" },
  { id: "f4", username: "neo_coder", status: "offline" as PresenceStatus, activity: "Offline" },
];
