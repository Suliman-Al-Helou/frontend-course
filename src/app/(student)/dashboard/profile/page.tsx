"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, GraduationCap, Mail, Pencil, PlayCircle, X } from "lucide-react";
import Logo from "@/components/Logo";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { useCurrentUser } from "@/features/auth";

const COVER_STYLES = [
  "bg-gradient-to-br from-primary/25 via-primary/10 to-sky-400/20",
  "bg-gradient-to-br from-primary/35 via-sky-500/15 to-background",
  "bg-gradient-to-br from-slate-900 via-primary/40 to-sky-900/60",
] as const;

export default function ProfilePage() {
  const { user } = useCurrentUser();
  const baseName = user?.name?.trim() || "—";
  const email = user?.email || "";
  const roleLabel =
    user?.role === "instructor" ? "محاضر" : user?.role === "admin" ? "مدير" : "طالب";

  const [savedName, setSavedName] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [coverIdx, setCoverIdx] = useState(0);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayName = savedName ?? baseName;

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  const startEditingName = () => {
    setDraftName(displayName === "—" ? "" : displayName);
    setEditingName(true);
    setLocalNotice(null);
  };

  const commitName = () => {
    const trimmed = draftName.trim();
    if (!trimmed) {
      setEditingName(false);
      return;
    }
    setSavedName(trimmed);
    setEditingName(false);
    setLocalNotice("تم تحديث الاسم مؤقتاً في هذه الجلسة (يتطلب ربط الخادم للحفظ الدائم).");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    setAvatarPreviewUrl(URL.createObjectURL(file));
    setLocalNotice("تم تحديث الصورة مؤقتاً في هذه الجلسة (يتطلب ربط الخادم للحفظ الدائم).");
  };

  const isDarkCover = coverIdx === 2;

  return (
    <div className="min-h-screen bg-background px-4 py-10" dir="rtl">
      <div className="mx-auto max-w-[440px]">
        <h1 className="mb-6 text-center text-2xl font-bold tracking-tight text-foreground">
          ملفي الشخصي
        </h1>

        <Card className="overflow-hidden rounded-[28px] border border-border/80 bg-card p-3 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.2)]">
          {/* Rounded inset cover banner with Future House logo + edit background button */}
          <div
            className={`relative h-36 overflow-hidden rounded-[20px] border border-border/50 transition-all duration-300 ${COVER_STYLES[coverIdx]}`}
          >
            {/* Subtle decorative Future House brand icon in background */}
            <div
              className={`pointer-events-none absolute right-4 bottom-3 flex items-center gap-2 transition-opacity ${
                isDarkCover ? "opacity-35" : "opacity-25"
              }`}
              aria-hidden="true"
            >
              <Logo size={42} />
            </div>

            {/* Subtle top-left glow */}
            <div
              className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-primary/25 blur-2xl"
              aria-hidden="true"
            />

            {/* Cover background edit icon button */}
            <button
              type="button"
              onClick={() => setCoverIdx((i) => (i + 1) % COVER_STYLES.length)}
              aria-label="تغيير خلفية الملف الشخصي"
              title="تغيير الخلفية"
              className="absolute top-3 left-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-card/85 text-foreground shadow-sm backdrop-blur-md transition-all hover:scale-105 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Centered overlapping Avatar with primary-color ring + bottom-left edit button */}
          <div className="relative z-10 flex flex-col items-center px-4 pb-2 -mt-12">
            <div className="relative">
              {/* Primary-color overline/ring around avatar */}
              <div className="rounded-full bg-gradient-to-tr from-primary via-primary to-sky-400 p-[3.5px] shadow-md">
                <div className="rounded-full bg-card p-[3px]">
                  {avatarPreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarPreviewUrl}
                      alt={displayName}
                      className="h-24 w-24 rounded-full object-cover"
                    />
                  ) : (
                    <Avatar
                      name={displayName === "—" ? email : displayName}
                      size="2xl"
                      className="h-24 w-24 text-2xl"
                    />
                  )}
                </div>
              </div>

              {/* Hidden file input for instant local avatar preview */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
                aria-label="اختر صورة شخصية"
              />

              {/* Edit icon at bottom-left of profile image */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="تعديل الصورة الشخصية"
                title="تعديل الصورة"
                className="absolute bottom-0.5 left-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Name (inline editable) + student icon (NO word "طالب") */}
            <div className="mt-4 w-full text-center">
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitName();
                  }}
                  className="mx-auto flex max-w-[280px] items-center justify-center gap-1.5"
                >
                  <input
                    autoFocus
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    aria-label="تعديل الاسم"
                    className="h-9 min-w-0 flex-1 rounded-[10px] border border-ring bg-background px-3 text-center text-sm font-semibold text-foreground outline-none ring-2 ring-ring/20"
                  />
                  <button
                    type="submit"
                    aria-label="حفظ الاسم"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-primary text-primary-foreground transition-all hover:brightness-110"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    aria-label="إلغاء تعديل الاسم"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-border bg-muted text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <div className="inline-flex max-w-full items-center justify-center gap-2">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary"
                    aria-label={`حساب ${roleLabel}`}
                    title={`حساب ${roleLabel}`}
                  >
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="truncate text-[20px] font-bold tracking-tight text-foreground">
                    {displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={startEditingName}
                    aria-label="تعديل الاسم"
                    title="تعديل الاسم"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Email directly under the name */}
              {email && (
                <p
                  dir="ltr"
                  className="mt-1 flex items-center justify-center gap-1.5 text-[13.5px] text-muted-foreground"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  <span className="truncate">{email}</span>
                </p>
              )}

              {localNotice && (
                <p
                  role="status"
                  className="mt-2.5 rounded-lg border border-primary/20 bg-primary/8 px-3 py-1.5 text-[11px] font-medium text-primary"
                >
                  {localNotice}
                </p>
              )}
            </div>
          </div>

          {/* Rounded subtle bottom navigation strip matching reference card */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-border/70 rounded-[18px] border border-border/70 bg-muted/40">
            <Link
              href="/dashboard/courses"
              className="flex flex-col items-center justify-center gap-1 py-3.5 text-foreground/85 transition-colors hover:bg-foreground/[0.03] hover:text-primary"
            >
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-[11.5px] font-medium">كورساتي</span>
            </Link>
            <Link
              href="/dashboard/continue"
              className="flex flex-col items-center justify-center gap-1 py-3.5 text-foreground/85 transition-colors hover:bg-foreground/[0.03] hover:text-primary"
            >
              <PlayCircle className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-[11.5px] font-medium">تابع التعلم</span>
            </Link>
            <Link
              href="/contact"
              className="flex flex-col items-center justify-center gap-1 py-3.5 text-foreground/85 transition-colors hover:bg-foreground/[0.03] hover:text-primary"
            >
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-[11.5px] font-medium">الدعم</span>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
