"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  User,
  Sliders,
  Shield,
  Lock,
  Volume2,
  VolumeX,
  Check,
  AlertCircle,
  RefreshCw,
  Download,
  Trash2,
  ExternalLink,
  Code2,
  Globe,
  Sparkles,
  Save,
} from "lucide-react";
import {
  isSoundMuted,
  toggleSoundMuted,
  playMatchFoundSound,
  playTestPassSound,
} from "@/lib/sound";

type SettingsTab = "PROFILE" | "PREFERENCES" | "PRIVACY" | "ACCOUNT";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<SettingsTab>("PROFILE");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Profile Form State
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [country, setCountry] = useState("Global");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["JavaScript", "Python"]);
  const [avatar, setAvatar] = useState("");

  // Preferences State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [defaultLang, setDefaultLang] = useState("javascript");
  const [autoFormat, setAutoFormat] = useState(true);
  const [matchmakingRange, setMatchmakingRange] = useState(350);

  // Privacy State
  const [publicResumeEnabled, setPublicResumeEnabled] = useState(true);
  const [campusLeagueVisible, setCampusLeagueVisible] = useState(true);

  const availableLanguages = [
    "JavaScript",
    "TypeScript",
    "Python",
    "C++",
    "Java",
    "Go",
    "Rust",
  ];

  useEffect(() => {
    setSoundEnabled(!isSoundMuted());

    const loadProfile = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          setUsername(data.username || "Developer");
          setEmail(data.email || "");
          if (data.profile) {
            setBio(data.profile.bio || "");
            setCountry(data.profile.country || "Global");
            setAvatar(data.profile.avatar || "");
            if (data.profile.languages) {
              setSelectedLanguages(data.profile.languages.split(",").map((s: string) => s.trim()));
            }
          }
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleToggleSound = () => {
    const newState = toggleSoundMuted();
    setSoundEnabled(!newState);
    if (!newState) {
      playTestPassSound();
    }
  };

  const handleTestAudio = () => {
    playMatchFoundSound();
  };

  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          country,
          languages: selectedLanguages.join(","),
          avatar: avatar.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update profile");
      }

      setFeedback({ type: "success", message: "Profile settings saved successfully." });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "An error occurred." });
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = () => {
    const userData = {
      username,
      email,
      bio,
      country,
      languages: selectedLanguages,
      preferences: {
        soundEnabled,
        defaultLang,
        autoFormat,
        matchmakingRange,
      },
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(userData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-data-${username}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-12 text-center space-y-3">
        <RefreshCw className="w-6 h-6 animate-spin text-[#00C8E5] mx-auto" />
        <div className="text-xs text-[#9EABC0]">Loading system configuration...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Page Header */}
      <div className="pb-4 border-b border-[#1E2430]">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#EEF1F5] tracking-tight flex items-center gap-2.5">
          <Sliders className="w-6 h-6 text-[#00C8E5]" /> Platform & Account Settings
        </h1>
        <p className="text-xs text-[#9EABC0] mt-1">
          Configure your developer identity, IDE preferences, audio cues, and public resume visibility.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1E2430] pb-2 overflow-x-auto text-xs">
        {[
          { key: "PROFILE", label: "Profile & Identity", icon: User },
          { key: "PREFERENCES", label: "IDE & Audio", icon: Sliders },
          { key: "PRIVACY", label: "Privacy & Resume", icon: Shield },
          { key: "ACCOUNT", label: "Account & Data", icon: Lock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as SettingsTab)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-[#00C8E5] text-[#0A0D12] shadow-sm"
                  : "bg-[#181C26] text-[#9EABC0] hover:text-white border border-[#2B3547]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981]"
              : "bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E]"
          }`}
        >
          {feedback.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Tab 1: Profile & Identity */}
      {activeTab === "PROFILE" && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <div className="bg-[#12161F] border border-[#1E2430] rounded-xl p-6 space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider text-[#9EABC0]">
              Developer Identity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Handle / Username
                </label>
                <input
                  type="text"
                  disabled
                  value={username}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-[#9EABC0] font-mono cursor-not-allowed"
                />
                <span className="text-[10px] text-[#9EABC0]/60 mt-1 block">
                  User handle is tied to your verified battle rating.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Account Email
                </label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-[#9EABC0] font-mono cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                Bio / Status Statement
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Competitive coder solving algorithms on CodeQuest..."
                className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white placeholder-[#9EABC0]/50 focus:outline-none focus:border-[#00C8E5]"
              />
              <div className="text-[10px] text-[#9EABC0] text-right mt-1 font-mono">
                {bio.length}/300 characters
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Region / Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. United States, India, Germany"
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white placeholder-[#9EABC0]/50 focus:outline-none focus:border-[#00C8E5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Avatar Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://example.com/avatar.png"
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white placeholder-[#9EABC0]/50 focus:outline-none focus:border-[#00C8E5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#EEF1F5] mb-2">
                Primary Programming Languages
              </label>
              <div className="flex flex-wrap gap-2">
                {availableLanguages.map((lang) => {
                  const isSelected = selectedLanguages.includes(lang);
                  return (
                    <button
                      type="button"
                      key={lang}
                      onClick={() => toggleLanguage(lang)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-[#00C8E5] text-[#0A0D12]"
                          : "bg-[#181C26] text-[#9EABC0] hover:text-white border border-[#2B3547]"
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#1E2430] flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-[#00C8E5] hover:bg-[#00B4CE] text-[#0A0D12] font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Save Profile Changes</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: IDE & Audio Preferences */}
      {activeTab === "PREFERENCES" && (
        <div className="space-y-6">
          <div className="bg-[#12161F] border border-[#1E2430] rounded-xl p-6 space-y-6">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider text-[#9EABC0]">
              Monaco IDE & Execution
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Default Problem Studio Language
                </label>
                <select
                  value={defaultLang}
                  onChange={(e) => setDefaultLang(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white focus:outline-none focus:border-[#00C8E5]"
                >
                  <option value="javascript">JavaScript (V8 Node.js)</option>
                  <option value="python">Python 3.12</option>
                  <option value="cpp">C++ (GCC 14)</option>
                  <option value="java">Java 21 (LTS)</option>
                  <option value="go">Go 1.23</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Matchmaking Elo Window ($\pm$)
                </label>
                <select
                  value={matchmakingRange}
                  onChange={(e) => setMatchmakingRange(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white focus:outline-none focus:border-[#00C8E5]"
                >
                  <option value={200}>$\pm 200$ Elo (Tighter matchmaking)</option>
                  <option value={350}>$\pm 350$ Elo (Standard)</option>
                  <option value={500}>$\pm 500$ Elo (Faster queue)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430]">
              <div>
                <div className="text-xs font-bold text-white">Auto-Format on Run</div>
                <div className="text-[11px] text-[#9EABC0]">
                  Automatically format code syntax using Prettier rules upon execution.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAutoFormat(!autoFormat)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  autoFormat ? "bg-[#00C8E5]" : "bg-[#232B3B]"
                }`}
              >
                <div
                  className={`bg-[#0A0D12] w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    autoFormat ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Synthetic Audio Settings */}
          <div className="bg-[#12161F] border border-[#1E2430] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider text-[#9EABC0]">
              Procedural Web Audio Engine
            </h2>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[#181C26] border border-[#2B3547] text-[#00C8E5]">
                  {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-[#9EABC0]" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Audio Feedback Cues</div>
                  <div className="text-[11px] text-[#9EABC0]">
                    Plays synthesized sound design for match found, test passes, and duels without MP3 assets.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTestAudio}
                  disabled={!soundEnabled}
                  className="px-3 py-1 bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs text-[#EEF1F5] font-semibold rounded-lg disabled:opacity-40 transition-colors"
                >
                  Test Cue
                </button>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    soundEnabled ? "bg-[#00C8E5]" : "bg-[#232B3B]"
                  }`}
                >
                  <div
                    className={`bg-[#0A0D12] w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      soundEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Privacy & Public Resume */}
      {activeTab === "PRIVACY" && (
        <div className="space-y-6">
          <div className="bg-[#12161F] border border-[#1E2430] rounded-xl p-6 space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider text-[#9EABC0]">
              Public Portfolio & Resume
            </h2>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430]">
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>Public Resume Card</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#00C8E5] text-[#0A0D12]">
                    /u/{username}
                  </span>
                </div>
                <div className="text-[11px] text-[#9EABC0] mt-0.5">
                  Allows recruiters and external peers to inspect your verified rating trajectory, solve rings, and combat records.
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={`/u/${username}`}
                  target="_blank"
                  className="px-3 py-1 bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs text-[#00C8E5] font-semibold rounded-lg flex items-center gap-1 transition-colors"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>

                <button
                  type="button"
                  onClick={() => setPublicResumeEnabled(!publicResumeEnabled)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    publicResumeEnabled ? "bg-[#00C8E5]" : "bg-[#232B3B]"
                  }`}
                >
                  <div
                    className={`bg-[#0A0D12] w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      publicResumeEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430]">
              <div>
                <div className="text-xs font-bold text-white">Campus League Representation</div>
                <div className="text-[11px] text-[#9EABC0]">
                  Include your verified Elo score in your collegiate institution ranking on the College Leaderboard.
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCampusLeagueVisible(!campusLeagueVisible)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  campusLeagueVisible ? "bg-[#00C8E5]" : "bg-[#232B3B]"
                }`}
              >
                <div
                  className={`bg-[#0A0D12] w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    campusLeagueVisible ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Account & Danger Zone */}
      {activeTab === "ACCOUNT" && (
        <div className="space-y-6">
          <div className="bg-[#12161F] border border-[#1E2430] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider text-[#9EABC0]">
              Account Authentication & Export
            </h2>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430]">
              <div>
                <div className="text-xs font-bold text-white">Export Personal Data</div>
                <div className="text-[11px] text-[#9EABC0]">
                  Download a machine-readable JSON archive containing your profile, preferences, and submissions.
                </div>
              </div>

              <button
                type="button"
                onClick={handleExportData}
                className="px-3.5 py-1.5 bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs text-[#EEF1F5] font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#00C8E5]" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-[#12161F] border border-[#F43F5E]/30 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#F43F5E] uppercase tracking-wider">
              Danger Zone
            </h2>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0A0D12] border border-[#F43F5E]/20">
              <div>
                <div className="text-xs font-bold text-white">Deactivate Account</div>
                <div className="text-[11px] text-[#9EABC0]">
                  Permanently delete your user profile, contest scores, and competitive records.
                </div>
              </div>

              <button
                type="button"
                onClick={() => alert("Account deactivation requires administrator verification.")}
                className="px-3.5 py-1.5 bg-[#F43F5E]/10 hover:bg-[#F43F5E]/20 border border-[#F43F5E]/40 text-[#F43F5E] font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Deactivate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
