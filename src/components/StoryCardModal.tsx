"use client";

import { useState } from "react";
import { Download, Share2, X } from "lucide-react";
import type { CompletedMatch, PlayerProfile, StoryTemplate } from "@/lib/types";

interface StoryCardModalProps {
  template: StoryTemplate;
  onChangeTemplate: (t: StoryTemplate) => void;
  onClose: () => void;
  profile: PlayerProfile;
  matches: CompletedMatch[];
}

export function StoryCardModal({
  template,
  onChangeTemplate,
  onClose,
  profile,
  matches,
}: StoryCardModalProps) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const latest = matches[0];

  const renderCanvasBlob = async (): Promise<Blob | null> => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Background per template
    ctx.fillStyle =
      template === "result"
        ? "#042F2E"
        : template === "recent"
          ? "#F4F9F8"
          : "#0F766E";
    ctx.fillRect(0, 0, 1080, 1920);

    // Header
    ctx.font = "800 58px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = template === "recent" ? "#0F766E" : "#D2F83F";
    ctx.fillText("TaraDink", 72, 130);

    ctx.textAlign = "right";
    ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle =
      template === "recent" ? "#475569" : "rgba(255,255,255,0.72)";
    ctx.fillText(
      template === "result"
        ? `${latest?.dateLabel ?? "DEC 25"} · ${latest?.courtName ?? "TRACK 30TH"}`
        : template === "recent"
          ? "LAST 7 DAYS · BGC"
          : "SEASON 2026",
      1008,
      126
    );

    ctx.textAlign = "center";
    if (template === "result") {
      ctx.fillStyle = "#D2F83F";
      ctx.beginPath();
      ctx.roundRect(220, 680, 640, 76, 38);
      ctx.fill();
      ctx.fillStyle = "#042F2E";
      ctx.font = "800 30px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        latest?.stakesDelta
          ? `BET GAME WON · +${latest.stakesDelta} STAKES PTS`
          : "MATCH COMPLETED",
        540,
        729
      );

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 185px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        `${String(latest?.scoreA ?? 11).padStart(2, "0")} — ${String(latest?.scoreB ?? 8).padStart(2, "0")}`,
        540,
        960
      );

      ctx.font = "700 44px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        `${latest?.teamAName ?? "Alex & Marco"} def. ${latest?.teamBName ?? "Ken & Bea"}`,
        540,
        1060
      );
    } else if (template === "recent") {
      ctx.fillStyle = "#5EEAD4";
      ctx.beginPath();
      ctx.roundRect(240, 440, 600, 76, 38);
      ctx.fill();
      ctx.fillStyle = "#042F2E";
      ctx.font = "800 30px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("RECENT FORM · +42 STAKES PTS", 540, 489);

      ctx.font = "800 185px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("5 — 1", 540, 710);

      ctx.fillStyle = "#475569";
      ctx.font = "700 40px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`${profile.displayName} · Track 30th Courts`, 540, 790);
    } else {
      ctx.fillStyle = "#042F2E";
      ctx.beginPath();
      ctx.roundRect(210, 560, 660, 76, 38);
      ctx.fill();
      ctx.fillStyle = "#5EEAD4";
      ctx.font = "800 28px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        `BGC PICKLE CLUB · ${profile.stakesPoints} STAKES PTS`,
        540,
        608
      );

      ctx.fillStyle = "#D2F83F";
      ctx.font = "800 240px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("#2", 540, 890);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 44px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("CLUB STAKES RANK", 540, 980);
    }

    // Bottom Summary Box
    ctx.fillStyle =
      template === "result" ? "rgba(255,255,255,0.08)" : "#042F2E";
    ctx.beginPath();
    ctx.roundRect(72, 1600, 936, 220, 36);
    ctx.fill();

    const cols =
      template === "recent"
        ? [
            ["83%", "WIN RATE"],
            ["+28", "PT DIFF"],
            ["3", "WIN STREAK"],
          ]
        : [
            [profile.internalRating.toFixed(2), "RATING"],
            ["70.6%", "WIN RATE"],
            ["#2", "CLUB RANK"],
          ];

    cols.forEach(([val, lbl], idx) => {
      const cx = 228 + idx * 312;
      ctx.fillStyle = template === "recent" ? "#D2F83F" : "#5EEAD4";
      ctx.font = "800 54px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(val, cx, 1705);
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.font = "700 26px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(lbl, cx, 1758);
    });

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  const handleShare = async () => {
    const blob = await renderCanvasBlob();
    if (!blob) return;
    const file = new File([blob], `taradink-${template}.png`, {
      type: "image/png",
    });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "TaraDink Story Card",
        });
        setStatusMsg("Shared to device sheet");
        return;
      } catch {
        // User cancelled or share unavailable; fall back to download
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taradink-${template}.png`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Saved 9:16 PNG for IG/FB Story");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="9:16 Story Share Card"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/80 p-4"
    >
      <div className="flex w-full max-w-[390px] items-center justify-between">
        <div className="flex gap-1.5">
          {(
            [
              ["result", "Game Result"],
              ["recent", "Recent Stats"],
              ["total", "Total & Rank"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTemplate(id)}
              className="pressable min-h-[34px] whitespace-nowrap rounded-full px-3 text-[11px] font-bold"
              style={{
                backgroundColor:
                  template === id
                    ? "var(--accent-optic-volt)"
                    : "rgba(255,255,255,0.14)",
                color: template === id ? "#042F2E" : "#FFFFFF",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close story preview"
          className="pressable flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-white/15 text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 9:16 Card Preview */}
      <div
        className="flex aspect-[9/16] w-full max-w-[310px] flex-col justify-between rounded-[20px] p-6 shadow-xl"
        style={{
          backgroundColor:
            template === "result"
              ? "#042F2E"
              : template === "recent"
                ? "#F4F9F8"
                : "#0F766E",
        }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-[18px] font-extrabold"
            style={{
              color: template === "recent" ? "#0F766E" : "#D2F83F",
            }}
          >
            TaraDink
          </span>
          <span
            className="text-[10px] font-bold"
            style={{
              color:
                template === "recent" ? "#475569" : "rgba(255,255,255,0.72)",
            }}
          >
            {template === "result"
              ? `${latest?.dateLabel ?? "DEC 25"} · ${latest?.courtName ?? "TRACK 30TH"}`
              : template === "recent"
                ? "LAST 7 DAYS · BGC"
                : "SEASON 2026"}
          </span>
        </div>

        {template === "result" && (
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="rounded-full bg-[#D2F83F] px-3 py-1 text-[10px] font-extrabold text-[#042F2E]">
              {latest?.stakesDelta
                ? `BET GAME WON · +${latest.stakesDelta} STAKES PTS`
                : "MATCH COMPLETED"}
            </span>
            <span className="tabular-nums text-[56px] font-extrabold leading-none text-white">
              {String(latest?.scoreA ?? 11).padStart(2, "0")} —{" "}
              {String(latest?.scoreB ?? 8).padStart(2, "0")}
            </span>
            <span className="text-[13px] font-bold text-white">
              {latest?.teamAName ?? "Alex & Marco"} def.{" "}
              {latest?.teamBName ?? "Ken & Bea"}
            </span>
          </div>
        )}

        {template === "recent" && (
          <div className="flex flex-col items-center gap-2.5 text-center">
            <span className="rounded-full bg-[#5EEAD4] px-3 py-1 text-[10px] font-extrabold text-[#042F2E]">
              RECENT FORM · +42 STAKES PTS
            </span>
            <span className="tabular-nums text-[56px] font-extrabold leading-none text-[#042F2E]">
              5 — 1
            </span>
            <span className="text-[12px] font-bold text-[#475569]">
              {profile.displayName} · Track 30th Courts
            </span>
          </div>
        )}

        {template === "total" && (
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="rounded-full bg-[#042F2E] px-3 py-1 text-[10px] font-extrabold text-[#5EEAD4]">
              BGC PICKLE CLUB · {profile.stakesPoints} PTS
            </span>
            <span className="tabular-nums text-[72px] font-extrabold leading-none text-[#D2F83F]">
              #2
            </span>
            <span className="text-[14px] font-extrabold text-white">
              CLUB STAKES RANK
            </span>
          </div>
        )}

        <div
          className="grid grid-cols-3 gap-2 rounded-[12px] p-3 text-center"
          style={{
            backgroundColor:
              template === "result" ? "rgba(255,255,255,0.08)" : "#042F2E",
          }}
        >
          {(template === "recent"
            ? [
                ["83%", "WIN RATE"],
                ["+28", "PT DIFF"],
                ["3", "STREAK"],
              ]
            : [
                [profile.internalRating.toFixed(2), "RATING"],
                ["70.6%", "WIN RATE"],
                ["#2", "RANK"],
              ]
          ).map(([val, lbl]) => (
            <div key={lbl} className="flex flex-col">
              <span
                className="tabular-nums text-[16px] font-extrabold"
                style={{
                  color: template === "recent" ? "#D2F83F" : "#5EEAD4",
                }}
              >
                {val}
              </span>
              <span className="text-[9px] font-bold text-white/70">{lbl}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Share / Download Action */}
      <div className="flex w-full max-w-[390px] flex-col gap-2">
        {statusMsg && (
          <p className="text-center text-[12px] font-semibold text-[var(--accent-crisp-mint)]">
            {statusMsg}
          </p>
        )}
        <button
          type="button"
          onClick={handleShare}
          className="pressable flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[14px] font-extrabold text-[#042F2E]"
        >
          <Share2 className="h-4 w-4" />
          Share / Save 9:16 PNG
          <Download className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
