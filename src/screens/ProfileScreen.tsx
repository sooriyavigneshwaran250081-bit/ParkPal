import React, { useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  Info,
  LogOut,
  Mail,
  Phone,
  Search,
  Shield,
  User,
} from 'lucide-react';
import { DialogModal } from '../components/DialogModal';
import { ParkpalLogo } from '../components/ParkpalLogo';
import type { RecentSearch, TravelStats, UserProfile } from '../types/parkpal';
import { formatRupees } from '../utils/fareCalculator';
import { validateProfileInputs } from '../utils/validation';

interface ProfileScreenProps {
  profile: UserProfile;
  stats: TravelStats;
  recentSearches: RecentSearch[];
  onSaveProfile: (updated: UserProfile) => void;
  onSelectRecentSearch: (start: string, destination: string) => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  stats,
  recentSearches,
  onSaveProfile,
  onSelectRecentSearch,
  onLogout,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
  }>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [showAppInfoModal, setShowAppInfoModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'PP';

  const startEditing = () => {
    setDraft(profile);
    setErrors({});
    setSaveSuccess(false);
    setIsEditing(true);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateProfileInputs(draft);
    if (!result.valid) {
      setErrors({
        fullName: result.fullNameError,
        email: result.emailError,
        phone: result.phoneError,
      });
      return;
    }

    onSaveProfile({
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    });
    setIsEditing(false);
    setErrors({});
    setSaveSuccess(true);
  };

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <section
        aria-label="Profile header"
        className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div
            aria-hidden="true"
            className="w-16 h-16 rounded-full bg-gradient-to-br from-[#008C8C] to-[#006666] text-white font-display font-bold text-xl flex items-center justify-center shrink-0 shadow-xs"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[22px] font-bold text-[#202B2B] truncate">
              {profile.fullName}
            </h1>
            <p className="text-sm text-[#718080] truncate">{profile.email}</p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#E6F5F3] hover:bg-[#008C8C] text-[#006666] hover:text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        )}
      </section>

      {saveSuccess && (
        <div
          role="status"
          className="rounded-2xl px-4 py-3 bg-[#EAF7F1] border border-[#BCE3CF] text-[#1C7D53] flex items-center gap-2 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Profile details updated and saved locally.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Personal Information Section */}
        <section
          aria-labelledby="personal-info-heading"
          className="lg:col-span-7 bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="personal-info-heading"
              className="font-display text-lg font-bold text-[#202B2B]"
            >
              Personal Information
            </h2>
            {isEditing && (
              <span className="text-xs font-semibold text-[#008C8C]">Editing Mode</span>
            )}
          </div>

          <form onSubmit={handleSave} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-xs font-semibold text-[#718080] mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#718080] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="profile-fullname"
                  type="text"
                  disabled={!isEditing}
                  value={isEditing ? draft.fullName : profile.fullName}
                  onChange={(e) => {
                    setDraft({ ...draft, fullName: e.target.value });
                    if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                  }}
                  className={`w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl border text-sm transition-colors ${
                    isEditing
                      ? 'bg-[#F7FAFA] border-[#008C8C] text-[#202B2B] focus:outline-none focus:ring-2 focus:ring-[#008C8C]/20'
                      : 'bg-[#F7FAFA]/70 border-[#E6F0EE] text-[#202B2B]'
                  }`}
                />
              </div>
              {errors.fullName && (
                <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#E05252]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.fullName}</span>
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-[#718080] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#718080] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="profile-email"
                  type="email"
                  disabled={!isEditing}
                  value={isEditing ? draft.email : profile.email}
                  onChange={(e) => {
                    setDraft({ ...draft, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  className={`w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl border text-sm transition-colors ${
                    isEditing
                      ? 'bg-[#F7FAFA] border-[#008C8C] text-[#202B2B] focus:outline-none focus:ring-2 focus:ring-[#008C8C]/20'
                      : 'bg-[#F7FAFA]/70 border-[#E6F0EE] text-[#202B2B]'
                  }`}
                />
              </div>
              {errors.email && (
                <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#E05252]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="profile-phone"
                className="block text-xs font-semibold text-[#718080] mb-1.5"
              >
                Phone Number
              </label>
              <div className="relative">
                <Phone
                  className="w-4 h-4 text-[#718080] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="profile-phone"
                  type="tel"
                  disabled={!isEditing}
                  value={isEditing ? draft.phone : profile.phone}
                  onChange={(e) => {
                    setDraft({ ...draft, phone: e.target.value });
                    if (errors.phone) setErrors({ ...errors, phone: undefined });
                  }}
                  className={`w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl border text-sm transition-colors ${
                    isEditing
                      ? 'bg-[#F7FAFA] border-[#008C8C] text-[#202B2B] focus:outline-none focus:ring-2 focus:ring-[#008C8C]/20'
                      : 'bg-[#F7FAFA]/70 border-[#E6F0EE] text-[#202B2B]'
                  }`}
                />
              </div>
              {errors.phone && (
                <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#E05252]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>

            {isEditing && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setErrors({});
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-[#D9E7E5] text-sm font-semibold text-[#202B2B] hover:bg-[#F7FAFA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-sm font-semibold text-white shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Settings & App Actions Section */}
        <section
          aria-labelledby="settings-heading"
          className="lg:col-span-5 bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6 space-y-3"
        >
          <h2 id="settings-heading" className="font-display text-lg font-bold text-[#202B2B] mb-2">
            Settings & Actions
          </h2>

          <div className="divide-y divide-[#E6F0EE]">
            <button
              type="button"
              onClick={startEditing}
              className="w-full min-h-[52px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F7FAFA] px-2 rounded-xl transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Edit3 className="w-4 h-4 text-[#008C8C]" />
                <span className="text-sm font-semibold text-[#202B2B]">Edit Profile</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#718080]" />
            </button>

            <button
              type="button"
              onClick={() => setShowAppInfoModal(true)}
              className="w-full min-h-[52px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F7FAFA] px-2 rounded-xl transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Info className="w-4 h-4 text-[#008C8C]" />
                <span className="text-sm font-semibold text-[#202B2B]">App Information</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#718080]" />
            </button>

            <button
              type="button"
              onClick={() => setShowAboutModal(true)}
              className="w-full min-h-[52px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F7FAFA] px-2 rounded-xl transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-[#008C8C]" />
                <span className="text-sm font-semibold text-[#202B2B]">About PARKPAL</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#718080]" />
            </button>

            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              className="w-full min-h-[52px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FDF2F2] px-2 rounded-xl transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <LogOut className="w-4 h-4 text-[#E05252]" />
                <span className="text-sm font-semibold text-[#E05252]">Logout</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#E05252]" />
            </button>
          </div>
        </section>
      </div>

      {/* Travel Records Section */}
      <section
        aria-labelledby="travel-records-heading"
        className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6 space-y-5"
      >
        <div>
          <h2 id="travel-records-heading" className="font-display text-lg font-bold text-[#202B2B]">
            Travel Records
          </h2>
          <p className="text-xs text-[#718080] mt-0.5">
            Activity summary stored locally on your device
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-4 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center shrink-0">
              <Search className="w-5 h-5" />
            </span>
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#202B2B]">
                {stats.totalSearches}
              </p>
              <p className="text-xs text-[#718080]">Total Route Searches</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-4 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6F5F3] text-[#006666] flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5" />
            </span>
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#202B2B]">
                {stats.savedRoutesCount}
              </p>
              <p className="text-xs text-[#718080]">Saved Bus Routes</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-4 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#202B2B]">
                {stats.recentJourneysCount}
              </p>
              <p className="text-xs text-[#718080]">Recent Journeys</p>
            </div>
          </div>
        </div>

        {recentSearches.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#718080]">Recent Search Records</h3>
            <div className="divide-y divide-[#E6F0EE] rounded-2xl border border-[#E6F0EE] overflow-hidden">
              {recentSearches.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRecentSearch(item.startingPoint, item.destination)}
                  className="w-full px-4 py-3 bg-[#F7FAFA]/60 hover:bg-[#E6F5F3]/60 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#202B2B] truncate">
                      {item.startingPoint} → {item.destination}
                    </p>
                    <p className="text-xs text-[#718080] mt-0.5">
                      {item.routeNumber ?? 'No direct sample route'}
                      {item.estimatedFare !== null ? ` · ${formatRupees(item.estimatedFare)}` : ''}
                      {item.estimatedMinutes !== null ? ` · ${item.estimatedMinutes} mins` : ''}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#008C8C] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* App Information Dialog */}
      <DialogModal
        open={showAppInfoModal}
        onClose={() => setShowAppInfoModal(false)}
        title="App Information"
        subtitle="PARKPAL Public Transport Planner"
        footer={
          <button
            type="button"
            onClick={() => setShowAppInfoModal(false)}
            className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white text-sm font-semibold"
          >
            Got it
          </button>
        }
      >
        <div className="space-y-3 text-sm text-[#394A4A]">
          <p>
            PARKPAL works completely offline using curated demonstration bus routes and sample fare
            tiers so you can plan trips without external network dependencies.
          </p>
          <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3.5 space-y-1.5 text-xs">
            <p className="font-semibold text-[#202B2B]">Local Data Storage</p>
            <p>
              Saved routes, recent searches, travel counts, and profile edits persist automatically
              in your browser&apos;s local storage across reloads and sign-outs.
            </p>
          </div>
        </div>
      </DialogModal>

      {/* About PARKPAL Dialog */}
      <DialogModal
        open={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        title="About PARKPAL"
        subtitle="Your Journey, Made Simple."
        footer={
          <button
            type="button"
            onClick={() => setShowAboutModal(false)}
            className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white text-sm font-semibold"
          >
            Close
          </button>
        }
      >
        <div className="space-y-4">
          <ParkpalLogo size="md" showTagline />
          <p className="text-sm text-[#394A4A] leading-relaxed">
            PARKPAL helps daily commuters find city bus routes, inspect intermediate stops,
            estimate sample ticket fares by distance, and keep favourite routes ready anytime.
          </p>
          <p className="text-xs font-medium text-[#718080]">Travel Smart. Travel Easy.</p>
        </div>
      </DialogModal>

      {/* Logout Confirmation Dialog */}
      <DialogModal
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        title="Logout of PARKPAL?"
        subtitle="You will return to the Login screen."
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(false)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-[#D9E7E5] text-sm font-semibold text-[#202B2B] hover:bg-[#F7FAFA]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setShowLogoutConfirm(false);
                onLogout();
              }}
              className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#E05252] hover:bg-[#c83f3f] text-sm font-semibold text-white cursor-pointer"
            >
              Logout
            </button>
          </>
        }
      >
        <p className="text-sm text-[#394A4A]">
          Your saved routes, recent searches, and profile updates will remain safely stored for when
          you log back in.
        </p>
      </DialogModal>
    </div>
  );
};
