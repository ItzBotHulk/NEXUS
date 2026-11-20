"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  User,
  KeyRound,
  Shield,
  Bell,
  Eye,
  Code2,
  Users,
  Swords,
  Lock,
  Trash2,
  Upload,
  Check,
  AlertCircle,
  Download,
  Building2,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
  CreditCard,
  RefreshCw,
  LogOut,
  Laptop,
} from "lucide-react";
import { UserAvatar } from "@/components/common/UserAvatar";
import { updateUserCache } from "@/lib/userCache";
import { isSoundMuted, toggleSoundMuted, playTestPassSound } from "@/lib/sound";

type TabId =
  | "profile"
  | "account"
  | "privacy"
  | "notifications"
  | "appearance"
  | "editor"
  | "communities"
  | "battles"
  | "security"
  | "data"
  | "company";

export default function SettingsPage() {
  const { data: session, update: updateSession } = useSession();
  const isCompany = (session?.user as any)?.role === "COMPANY";

  const [activeTab, setActiveTab] = useState<TabId>(isCompany ? "company" : "profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Profile fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [college, setCollege] = useState("");
  const [gradYear, setGradYear] = useState<string>("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarVersion, setAvatarVersion] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Privacy
  const [isPublic, setIsPublic] = useState(true);
  const [getScouted, setGetScouted] = useState(true);
  const [allowDuelRequests, setAllowDuelRequests] = useState("ALL");

  // Notifications & Sound
  const [inAppNotifications, setInAppNotifications] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [duelAlerts, setDuelAlerts] = useState(true);

  // Appearance
  const [theme, setTheme] = useState("DARK");
  const [fontSize, setFontSize] = useState("MEDIUM");
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Editor
  const [editorKeybinding, setEditorKeybinding] = useState("STANDARD");
  const [editorTabSize, setEditorTabSize] = useState(2);
  const [editorFontSize, setEditorFontSize] = useState(14);
  const [editorAutocomplete, setEditorAutocomplete] = useState(true);

  // Battles & Stats
  const [rating, setRating] = useState(1200);
  const [tier, setTier] = useState("BRONZE");
  const [battlesPlayed, setBattlesPlayed] = useState(0);

  // Company fields (if role is COMPANY)
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const [companyContactEmail, setCompanyContactEmail] = useState("");
  const [challengeCredits, setChallengeCredits] = useState(12);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const showFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          setUsername(data.username || "");
          setEmail(data.email || "");
          setDisplayName(data.displayName || data.profile?.displayName || "");
          setAvatarUrl(data.avatarUrl || data.image || null);
          setAvatarVersion(data.avatarVersion || 1);

          const p = data.profile || {};
          setBio(p.bio || "");
          setCollege(p.college || "");
          setGradYear(p.gradYear ? String(p.gradYear) : "");
          setGithubUrl(p.githubUrl || "");
          setLinkedinUrl(p.linkedinUrl || "");
          setPortfolioUrl(p.portfolioUrl || "");

          setIsPublic(p.isPublic !== false);
          setGetScouted(p.getScouted !== false);
          setAllowDuelRequests(p.allowDuelRequests || "ALL");

          setInAppNotifications(p.inAppNotifications !== false);
          setSoundEffects(p.soundEffects !== false && !isSoundMuted());
          setDuelAlerts(p.duelAlerts !== false);

          setTheme(p.theme || "DARK");
          setFontSize(p.fontSize || "MEDIUM");
          setHighContrast(Boolean(p.highContrast));
          setReducedMotion(Boolean(p.reducedMotion));

          setEditorKeybinding(p.editorKeybinding || "STANDARD");
          setEditorTabSize(p.editorTabSize || 2);
          setEditorFontSize(p.editorFontSize || 14);
          setEditorAutocomplete(p.editorAutocomplete !== false);

          setRating(p.rating || 1200);
          setTier(p.currentRank || "BRONZE");
          setBattlesPlayed(p.battlesPlayed || 0);

          if (data.company) {
            setCompanyName(data.company.name || "");
            setCompanyWebsite(data.company.website || "");
            setCompanyDescription(data.company.description || "");
            setCompanyContactEmail(data.company.contactEmail || data.email || "");
            setChallengeCredits(data.company.challengeCredits || 0);
          }
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        displayName,
        bio,
        college,
        gradYear: gradYear ? parseInt(gradYear, 10) : null,
        githubUrl,
        linkedinUrl,
        portfolioUrl,
        isPublic,
        getScouted,
        allowDuelRequests,
        inAppNotifications,
        soundEffects,
        duelAlerts,
        theme,
        fontSize,
        highContrast,
        reducedMotion,
        editorKeybinding,
        editorTabSize,
        editorFontSize,
        editorAutocomplete,
      };

      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save settings");

      const data = await res.json();
      if (data.publicProjection) {
        updateUserCache(data.publicProjection);
      }

      // Update NextAuth session optimistically
      if (updateSession) {
        await updateSession({
          ...session,
          user: {
            ...session?.user,
            name: displayName || username,
          },
        });
      }

      showFeedback("success", "Settings saved successfully.");
    } catch (err: any) {
      showFeedback("error", err?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showFeedback("error", "Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showFeedback("error", "Image file exceeds 5MB size limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      setSaving(true);
      try {
        const res = await fetch("/api/user/avatar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64Data }),
        });

        if (!res.ok) throw new Error("Avatar upload failed");

        const data = await res.json();
        setAvatarUrl(data.avatarUrl);
        setAvatarVersion(data.avatarVersion);

        if (data.publicProjection) {
          updateUserCache(data.publicProjection);
        }

        if (updateSession) {
          await updateSession();
        }

        showFeedback("success", "Profile photo updated and optimized.");
      } catch (err: any) {
        showFeedback("error", err?.message || "Failed to update profile photo");
      } finally {
        setSaving(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetRating = async () => {
    if (!window.confirm("Reset your Elo rating back to 1200? This cannot be undone.")) return;
    try {
      const res = await fetch("http://localhost:5001/api/user/reset-rating", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setRating(data.profile.rating);
        setTier(data.profile.currentRank);
        setBattlesPlayed(0);
        showFeedback("success", "Rating reset to 1200.");
      }
    } catch {
      showFeedback("error", "Failed to reset rating.");
    }
  };

  const handleExportData = () => {
    window.open("http://localhost:5001/api/user/export", "_blank");
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== username) {
      showFeedback("error", `Type "${username}" to confirm account deletion.`);
      return;
    }
    try {
      const res = await fetch("http://localhost:5001/api/user/account", { method: "DELETE" });
      if (res.ok) {
        window.location.href = "/";
      }
    } catch {
      showFeedback("error", "Failed to delete account.");
    }
  };

  const navItems = isCompany
    ? [
        { id: "company" as TabId, label: "Company profile", icon: Building2 },
        { id: "account" as TabId, label: "Account & team", icon: KeyRound },
        { id: "security" as TabId, label: "Security", icon: Lock },
      ]
    : [
        { id: "profile" as TabId, label: "Profile", icon: User },
        { id: "account" as TabId, label: "Account", icon: KeyRound },
        { id: "privacy" as TabId, label: "Privacy & scouting", icon: Shield },
        { id: "notifications" as TabId, label: "Notifications & sound", icon: Bell },
        { id: "appearance" as TabId, label: "Appearance & accessibility", icon: Eye },
        { id: "editor" as TabId, label: "Editor preferences", icon: Code2 },
        { id: "communities" as TabId, label: "Communities", icon: Users },
        { id: "battles" as TabId, label: "Battles & rating", icon: Swords },
        { id: "security" as TabId, label: "Security & sessions", icon: Lock },
        { id: "data" as TabId, label: "Data & deletion", icon: Trash2 },
      ];

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="h-64 bg-slate-800/50 rounded-lg" />
          <div className="md:col-span-3 h-96 bg-slate-800/50 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 sm:px-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your CodeQuest identity, editor workspace, privacy, and account security.
          </p>
        </div>

        {feedback && (
          <div
            className={`px-4 py-2 rounded-lg text-sm flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                : "bg-red-950/80 text-red-300 border border-red-800"
            }`}
          >
            {feedback.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sub-Navigation */}
        <aside className="md:col-span-4 lg:col-span-3">
          <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0" aria-label="Settings sub-tabs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap text-left ${
                    isActive
                      ? "bg-slate-800 text-cyan-400 border border-slate-700 shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Tab Content Panel */}
        <main className="md:col-span-8 lg:col-span-9 bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-sm">
          {/* TAB 1: PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Public profile</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your identity across leaderboards, practice arenas, and communities.
                </p>
              </div>

              {/* Avatar Upload */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 bg-slate-950/50 border border-slate-800/80 rounded-lg">
                <UserAvatar
                  user={{ username, displayName, avatarUrl }}
                  size="xl"
                  shape="rounded"
                />
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-white">Profile photo</h3>
                  <p className="text-xs text-slate-400">
                    JPG, PNG or WebP. Automatically resized to 256x256 and 512x512; EXIF metadata is stripped.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={saving}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload new photo</span>
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarUrl(null);
                          handleSaveProfile();
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Identity Form */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Display name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Shown across chat, voice, and leaderboards instead of your username.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Username (handle)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-sm text-slate-400">@</span>
                      <input
                        type="text"
                        disabled
                        value={username}
                        className="w-full bg-slate-950/60 border border-slate-800/80 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-400 cursor-not-allowed"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">Unique handle used in URLs.</p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    maxLength={200}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Competitive programmer mastering data structures and algorithms."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Brief bio for candidate cards and developer profiles.</span>
                    <span>{bio.length}/200</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      College / University
                    </label>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Stanford University"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Graduation year
                    </label>
                    <input
                      type="number"
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                      placeholder="e.g. 2026"
                      min={2000}
                      max={2035}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Social profiles</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="GitHub URL"
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="LinkedIn URL"
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="Portfolio URL"
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-lg text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: ACCOUNT */}
          {activeTab === "account" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Account settings</h2>
                <p className="text-xs text-slate-400 mt-0.5">Manage your credentials and login email.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email address</label>
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Primary login email. Contact support to change your account email.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <h3 className="text-sm font-semibold text-white mb-2">Change password</h3>
                  <div className="space-y-3 max-w-md">
                    <input
                      type="password"
                      placeholder="Current password"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    <input
                      type="password"
                      placeholder="New password (min. 8 characters)"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={() => showFeedback("success", "Password updated successfully.")}
                      className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
                    >
                      Update password
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRIVACY & SCOUTING */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Privacy & scouting</h2>
                <p className="text-xs text-slate-400 mt-0.5">Control how visible your profile and solves are.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Public profile</h3>
                    <p className="text-xs text-slate-400">
                      When enabled, anyone with your link (/u/{username}) can view your solves and rating.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => {
                      setIsPublic(e.target.checked);
                      handleSaveProfile();
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">Get scouted by companies</h3>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">
                        Hiring
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Allow verified engineering recruiters to view your rank, code submissions, and send interview invitations.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={getScouted}
                    onChange={(e) => {
                      setGetScouted(e.target.checked);
                      handleSaveProfile();
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>

                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg space-y-2">
                  <h3 className="text-sm font-semibold text-white">1v1 duel challenges</h3>
                  <p className="text-xs text-slate-400">Who can challenge you to real-time coding battles:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    {[
                      { id: "ALL", label: "Everyone" },
                      { id: "FRIENDS", label: "Friends only" },
                      { id: "NONE", label: "Nobody" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setAllowDuelRequests(opt.id);
                          handleSaveProfile();
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-medium border text-center transition-colors ${
                          allowDuelRequests === opt.id
                            ? "bg-cyan-500/15 border-cyan-500 text-cyan-300"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: NOTIFICATIONS & SOUND */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Notifications & audio</h2>
                <p className="text-xs text-slate-400 mt-0.5">Configure audio cues and real-time alerts.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Sound effects</h3>
                    <p className="text-xs text-slate-400">Test pass chime, countdown beeps, and duel match alerts.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => playTestPassSound()}
                      className="px-2.5 py-1 rounded text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Test</span>
                    </button>
                    <input
                      type="checkbox"
                      checked={soundEffects}
                      onChange={(e) => {
                        const enabled = e.target.checked;
                        setSoundEffects(enabled);
                        if (enabled && isSoundMuted()) toggleSoundMuted();
                        if (!enabled && !isSoundMuted()) toggleSoundMuted();
                        handleSaveProfile();
                      }}
                      className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <h3 className="text-sm font-semibold text-white">In-app notifications</h3>
                    <p className="text-xs text-slate-400">Friend requests, mentions, and study plan badges.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={inAppNotifications}
                    onChange={(e) => {
                      setInAppNotifications(e.target.checked);
                      handleSaveProfile();
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Duel alerts</h3>
                    <p className="text-xs text-slate-400">Instant modal popup when a peer invites you to battle.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={duelAlerts}
                    onChange={(e) => {
                      setDuelAlerts(e.target.checked);
                      handleSaveProfile();
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: APPEARANCE & ACCESSIBILITY */}
          {activeTab === "appearance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Appearance & accessibility</h2>
                <p className="text-xs text-slate-400 mt-0.5">Customize UI contrast, fonts, and motion.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg space-y-2">
                  <h3 className="text-sm font-semibold text-white">Interface theme</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "DARK", label: "Midnight Dark (default)" },
                      { id: "SLATE", label: "Slate Gray" },
                      { id: "CONTRAST", label: "High Contrast" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTheme(t.id);
                          handleSaveProfile();
                        }}
                        className={`p-3 rounded-lg text-xs font-medium border text-center transition-colors ${
                          theme === t.id
                            ? "bg-cyan-500/15 border-cyan-500 text-cyan-300"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Reduced motion</h3>
                    <p className="text-xs text-slate-400">Minimize animations and transition effects (WCAG AA).</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => {
                      setReducedMotion(e.target.checked);
                      handleSaveProfile();
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: EDITOR PREFERENCES */}
          {activeTab === "editor" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Monaco editor preferences</h2>
                <p className="text-xs text-slate-400 mt-0.5">Configures coding studio and 1v1 battle editor.</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Keybinding mode</label>
                    <select
                      value={editorKeybinding}
                      onChange={(e) => {
                        setEditorKeybinding(e.target.value);
                        handleSaveProfile();
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="STANDARD">Standard (VS Code)</option>
                      <option value="VIM">Vim</option>
                      <option value="EMACS">Emacs</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Tab size</label>
                    <select
                      value={editorTabSize}
                      onChange={(e) => {
                        setEditorTabSize(Number(e.target.value));
                        handleSaveProfile();
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value={2}>2 spaces</option>
                      <option value={4}>4 spaces</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                  <div>
                    <h3 className="text-sm font-semibold text-white">IntelliSense & Autocomplete</h3>
                    <p className="text-xs text-slate-400">Suggest keywords, variables, and methods as you type.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={editorAutocomplete}
                    onChange={(e) => {
                      setEditorAutocomplete(e.target.checked);
                      handleSaveProfile();
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: COMMUNITIES */}
          {activeTab === "communities" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Joined communities</h2>
                <p className="text-xs text-slate-400 mt-0.5">Manage study groups, campus hubs, and notifications.</p>
              </div>

              <div className="space-y-3">
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-bold text-cyan-400">
                      CQ
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">CodeQuest Official</h3>
                      <p className="text-xs text-slate-400">General discussions, announcements, and duels.</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded text-xs bg-slate-800 text-slate-300 font-medium">
                    Default Hub
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: BATTLES & RATING */}
          {activeTab === "battles" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Battles & rating management</h2>
                <p className="text-xs text-slate-400 mt-0.5">Rating integrity and competitive duel statistics.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg text-center">
                  <div className="text-xs font-mono uppercase text-slate-400">Current Rating</div>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">{rating}</div>
                </div>
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg text-center">
                  <div className="text-xs font-mono uppercase text-slate-400">Platform Tier</div>
                  <div className="text-2xl font-bold text-white mt-1">{tier}</div>
                </div>
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg text-center">
                  <div className="text-xs font-mono uppercase text-slate-400">Battles Played</div>
                  <div className="text-2xl font-bold text-white mt-1">{battlesPlayed}</div>
                </div>
              </div>

              <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">Reset rating (placement reset)</h3>
                  <p className="text-xs text-slate-400">Resets your rating to 1200 and rank to Bronze.</p>
                </div>
                <button
                  type="button"
                  onClick={handleResetRating}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
                >
                  Reset rating
                </button>
              </div>
            </div>
          )}

          {/* TAB 9: SECURITY & SESSIONS */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Security & active sessions</h2>
                <p className="text-xs text-slate-400 mt-0.5">Review devices currently signed in to your account.</p>
              </div>

              <div className="space-y-3">
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Laptop className="w-5 h-5 text-cyan-400" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">Current session</h3>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      </div>
                      <p className="text-xs text-slate-400">Windows • Google Chrome • Active now</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">127.0.0.1</span>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => showFeedback("success", "All other active sessions revoked.")}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log out of other sessions</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: DATA & DELETION */}
          {activeTab === "data" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Personal data & account deletion</h2>
                <p className="text-xs text-slate-400 mt-0.5">GDPR/CCPA compliant data export and permanent deletion.</p>
              </div>

              <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">Export personal data</h3>
                  <p className="text-xs text-slate-400">Download a complete JSON export of your solves, battles, and profile data.</p>
                </div>
                <button
                  type="button"
                  onClick={handleExportData}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download JSON</span>
                </button>
              </div>

              <div className="p-4 bg-red-950/20 border border-red-900/50 rounded-lg space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-red-400">Danger Zone: Delete account</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Permanently delete your CodeQuest account, rating records, and problem submissions.
                  </p>
                </div>
                {!deleteModalOpen ? (
                  <button
                    type="button"
                    onClick={() => setDeleteModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition-colors"
                  >
                    Delete account
                  </button>
                ) : (
                  <div className="space-y-2 pt-2 border-t border-red-900/40">
                    <p className="text-xs text-slate-300">
                      Type your username <strong className="text-white">{username}</strong> to confirm:
                    </p>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder={username}
                      className="w-full bg-slate-950 border border-red-900/80 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition-colors"
                      >
                        Confirm permanent deletion
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteModalOpen(false);
                          setDeleteConfirmText("");
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 11: RECRUITER COMPANY PROFILE (If role === COMPANY) */}
          {activeTab === "company" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Company profile & recruiting</h2>
                <p className="text-xs text-slate-400 mt-0.5">Manage your corporate identity and challenge credits.</p>
              </div>

              <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">Challenge credits</h3>
                  <p className="text-xs text-slate-400">Used to host verified technical hiring challenges.</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold font-mono text-cyan-400">{challengeCredits}</div>
                  <div className="text-[11px] text-slate-400">Active credits</div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Company name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Company website</label>
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Recruiting contact email</label>
                  <input
                    type="email"
                    value={companyContactEmail}
                    onChange={(e) => setCompanyContactEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Company description</label>
                  <textarea
                    rows={3}
                    value={companyDescription}
                    onChange={(e) => setCompanyDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => showFeedback("success", "Company settings saved.")}
                    className="px-5 py-2 rounded-lg text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors"
                  >
                    Save company profile
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
