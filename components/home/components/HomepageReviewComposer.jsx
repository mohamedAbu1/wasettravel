"use client";

import { useState } from "react";
import { FaCheckCircle, FaPaperPlane, FaSignInAlt, FaStar } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";

export default function HomepageReviewComposer() {
  const { userData } = useAuth();
  const { handleLoginOpen } = useData();
  const { t } = useTranslation("home");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating || !comment.trim() || isSubmitting) {
      setStatus({ type: "error", message: t("reviewFormRequired") });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "", message: "" });
    let result;
    try {
      const response = await fetch("/api/home-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating, comment }),
      });
      result = await response.json();
      if (!response.ok) result.success = false;
    } catch (error) {
      result = { success: false, error: error.message };
    }
    setIsSubmitting(false);

    if (!result?.success) {
      setStatus({ type: "error", message: result?.error || t("reviewFormError") });
      return;
    }

    setComment("");
    setRating(0);
    window.dispatchEvent(new CustomEvent("homepage-review-created", { detail: result.review }));
    setStatus({ type: "success", message: t("reviewFormSuccess") });
  };

  return (
    <div className="home-review-composer mt-8 w-full max-w-7xl rounded-[1.6rem] border border-[var(--line)] bg-[var(--surface-raised)]/80 p-5 shadow-[0_1rem_2.5rem_rgba(0,0,0,.14)] backdrop-blur sm:p-7">
      <div className="grid gap-7 lg:grid-cols-[.72fr_1.28fr] lg:items-center">
        <div>
          <p className="stone-kicker mb-3">{t("shareYourExperience")}</p>
          <h3 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">{t("reviewPromptHome")}</h3>
          <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--muted)]">{t("reviewPromptHomeHint")}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--muted)]">
            <FaCheckCircle className="text-[var(--color)]" aria-hidden="true" />
            {t("verifiedTravelerReview")}
          </div>
        </div>

        {!userData ? (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="text-base font-semibold text-[var(--foreground)]">{t("loginToComment")}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t("loginToCommentHint")}</p>
            <button type="button" onClick={handleLoginOpen} className="stone-button mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-3 font-bold">
              <FaSignInAlt aria-hidden="true" />
              {t("signInToComment")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="grid gap-2">
                <span className="text-xs font-bold uppercase tracking-[.12em] text-[var(--muted)]">{t("chooseRating")}</span>
                <div className="flex min-h-12 items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-3" role="radiogroup" aria-label={t("chooseRating")}>
                  {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} ${t("stars")}`} onClick={() => setRating(value)} className="rounded-md p-1.5 text-lg transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[var(--color)]"><FaStar className={value <= rating ? "text-[var(--color)]" : "text-[var(--line)]"} aria-hidden="true" /></button>)}
                </div>
            </div>

            <label className="mt-4 grid gap-2 text-xs font-bold uppercase tracking-[.12em] text-[var(--muted)]">
              {t("writeYourComment")}
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={2000} rows={4} required placeholder={t("commentPlaceholder")} className="w-full resize-y rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] p-4 text-sm normal-case tracking-normal text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--color)] focus:ring-2 focus:ring-[var(--color)]/20" />
            </label>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--muted)]">{comment.length}/2000</span>
              <button type="submit" disabled={isSubmitting} className="stone-button inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50">
                <FaPaperPlane aria-hidden="true" />
                {isSubmitting ? t("submittingComment") : t("submitComment")}
              </button>
            </div>
            {status.message ? <p role={status.type === "error" ? "alert" : "status"} className={`mt-3 rounded-xl border px-4 py-3 text-sm font-semibold ${status.type === "error" ? "border-[#a34e42]/30 bg-[#a34e42]/10 text-[#a34e42]" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}>{status.message}</p> : null}
          </form>
        )}
      </div>
    </div>
  );
}
