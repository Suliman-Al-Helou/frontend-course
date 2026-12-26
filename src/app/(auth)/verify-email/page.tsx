"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Mail, AlertCircle } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const verifyUrl = searchParams.get("verify_url");
  const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">(
    verifyUrl ? "verifying" : "idle",
  );
  const [message, setMessage] = useState<string>("");
  const isResendingRef = useRef(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!verifyUrl) return;
    let active = true;
    api
      .get(verifyUrl)
      .then(() => {
        if (!active) return;
        setStatus("verified");
        setMessage("تم تأكيد بريدك الإلكتروني بنجاح.");
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        setMessage("رابط التفعيل غير صالح أو منتهي الصلاحية.");
      });
    return () => {
      active = false;
    };
  }, [verifyUrl]);

  const handleResend = async () => {
    if (isResendingRef.current) return;
    isResendingRef.current = true;
    setResending(true);
    try {
      const { data } = await api.post<{ message?: string }>("/email/verification-notification");
      setMessage(data?.message || "تم إرسال رابط التفعيل إلى بريدك الإلكتروني.");
    } catch {
      setMessage("تعذّر إرسال رابط التفعيل، تأكد من تسجيل دخولك وحاول مرة أخرى.");
    } finally {
      isResendingRef.current = false;
      setResending(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8 text-center space-y-5">
        {status === "verified" ? (
          <CheckCircle2 className="size-12 text-success mx-auto" aria-hidden="true" />
        ) : status === "error" ? (
          <AlertCircle className="size-12 text-destructive mx-auto" aria-hidden="true" />
        ) : (
          <Mail className="size-12 text-primary mx-auto" aria-hidden="true" />
        )}

        <h1 className="text-xl font-bold text-foreground">تأكيد البريد الإلكتروني</h1>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {status === "verifying"
            ? "جاري التحقق من رابط التفعيل..."
            : message || "يرجى التحقق من بريدك الإلكتروني والنقر على رابط التفعيل."}
        </p>

        <div className="flex flex-col gap-2.5 pt-2">
          {status === "verified" ? (
            <Button asChild>
              <Link href="/dashboard">الانتقال إلى لوحة التحكم</Link>
            </Button>
          ) : (
            <Button type="button" onClick={handleResend} disabled={resending}>
              {resending ? "جاري الإرسال..." : "إعادة إرسال رابط التفعيل"}
            </Button>
          )}
          <Button asChild variant="ghost" size="sm" className="min-h-[44px]">
            <Link href="/login">العودة لتسجيل الدخول</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
