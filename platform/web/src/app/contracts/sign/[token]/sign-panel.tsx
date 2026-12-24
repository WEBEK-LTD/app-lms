"use client";

import { useActionState, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useFormStatus } from "react-dom";
import { checkContractCodeAction, requestContractCodeAction, signContractAction, type SignState } from "@/app/actions/contracts";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import type { Lang } from "@/i18n/config";
import { keepChoice } from "@/lib/keep-choice";

/**
 * 252 The signing page's two steps: confirm the email with a 6-digit code,
 * then sign. The signature is always kept as a PNG: typed in a handwriting
 * font (drawn here on a canvas), or drawn with a mouse, a pen or a finger.
 * The server checks everything again.
 */

export interface SignWords {
  nameLabel: string;
  titleLabel: string;
  agree: string;
  signHow: string;
  typed: string;
  drawn: string;
  touch: string;
  typedHint: string;
  typedLabel: string;
  drawHint: string;
  touchHint: string;
  clear: string;
  submit: string;
  signing: string;
  missingSignature: string;
  sendCode: string;
  sendAgain: string;
  codeLabel: string;
  checkCode: string;
}

const initial: SignState = {};
const input = "h-12 w-full rounded-[12px] border border-line-strong bg-white px-3.5 text-base";

function Submit({ children, pendingText, className }: { children: React.ReactNode; pendingText?: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className} cursor-pointer`}>
      {pending ? <Icon name="progress_activity" size={18} className="animate-spin" /> : null}
      {pending && pendingText ? pendingText : children}
    </button>
  );
}

function Message({ state }: { state: SignState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`m-0 rounded-xl px-4 py-3 text-[15px] font-semibold ${state.ok ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}>
      {state.message}
    </p>
  );
}

/** Step 1: a code to the contract's email, then the code typed here. */
export function CodeStep({ token, words }: { token: string; words: SignWords }) {
  const [sent, send] = useActionState(requestContractCodeAction, initial);
  const [checked, check] = useActionState(checkContractCodeAction, initial);
  const asked = sent.codeSent || checked.codeSent;
  return (
    <div className="flex flex-col gap-3">
      <Message state={checked.message ? checked : sent} />
      {asked ? (
        <form action={check} className="flex flex-wrap items-end gap-3" noValidate>
          <input type="hidden" name="token" value={token} />
          <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
            <label htmlFor="f-code" className="text-sm font-semibold">
              {words.codeLabel}
            </label>
            <input id="f-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} dir="ltr" className={`${input} tracking-[0.3em]`} aria-invalid={checked.errors?.code ? true : undefined} />
          </div>
          <Submit className={`${btn.primary} h-12`}>{words.checkCode}</Submit>
        </form>
      ) : null}
      <form action={send}>
        <input type="hidden" name="token" value={token} />
        <Submit className={`${asked ? btn.secondary : btn.primary} h-11`}>
          <Icon name="mail" size={18} />
          {asked ? words.sendAgain : words.sendCode}
        </Submit>
      </form>
    </div>
  );
}

type Method = "typed" | "drawn" | "touch";

const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

/** The typed name drawn in the handwriting font, as a PNG. */
async function typedPng(text: string, fontFamily: string): Promise<string> {
  const size = 84;
  const font = `${size}px ${fontFamily}`;
  try {
    await document.fonts.load(font, text);
  } catch {
    // The fallback handwriting font is used.
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = font;
  const width = Math.min(2000, Math.ceil(ctx.measureText(text).width) + 60);
  canvas.width = Math.max(200, width);
  canvas.height = 160;
  ctx.font = font;
  ctx.fillStyle = "#0E0D24";
  ctx.textBaseline = "middle";
  const rtl = ARABIC.test(text);
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  return canvas.toDataURL("image/png");
}

/** A box to sign in with a mouse, a pen or a finger. */
function Pad({ label, onChange, clearLabel }: { label: string; onChange: (png: string, pointer: string) => void; clearLabel: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const ink = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const rect = c.getBoundingClientRect();
    c.width = Math.round(rect.width * ratio);
    c.height = Math.round(rect.height * ratio);
    const ctx = c.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#0E0D24";
  }, []);

  const point = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div className="flex flex-col gap-2">
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        data-signature-pad=""
        className="h-[190px] w-full cursor-crosshair touch-none rounded-[12px] border border-line-strong bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          last.current = point(e);
          const ctx = canvas.current!.getContext("2d")!;
          ctx.beginPath();
          ctx.arc(last.current.x, last.current.y, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = "#0E0D24";
          ctx.fill();
          ink.current = true;
        }}
        onPointerMove={(e) => {
          if (!drawing.current || !last.current) return;
          const p = point(e);
          const ctx = canvas.current!.getContext("2d")!;
          ctx.beginPath();
          ctx.moveTo(last.current.x, last.current.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          last.current = p;
        }}
        onPointerUp={(e) => {
          drawing.current = false;
          last.current = null;
          if (ink.current) onChange(canvas.current!.toDataURL("image/png"), e.pointerType);
        }}
        onPointerCancel={() => {
          drawing.current = false;
          last.current = null;
        }}
      />
      <button
        type="button"
        className={`${btn.ghost} h-9 w-fit cursor-pointer px-3 text-sm`}
        onClick={() => {
          const c = canvas.current!;
          c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
          ink.current = false;
          onChange("", "");
        }}
      >
        <Icon name="close" size={17} />
        {clearLabel}
      </button>
    </div>
  );
}

/** Step 2: name, title, "I have read and agree", the signature. */
export function SignStep({ token, hash, lang, words, fontFamily }: { token: string; hash: string; lang: Lang; words: SignWords; fontFamily: string }) {
  const [state, action] = useActionState(signContractAction, initial);
  const v = state.values ?? {};
  const [method, setMethod] = useState<Method>((["typed", "drawn", "touch"] as const).find((m) => m === v.method) ?? "typed");
  const [typed, setTyped] = useState(v.typed ?? "");
  const [image, setImage] = useState("");
  const [drawnWith, setDrawnWith] = useState("");
  const [local, setLocal] = useState("");

  const typing = useRef(0);
  /** The typed name as a PNG, the newest only (a slower one for an older text is dropped). */
  const typedImage = (text: string) => {
    const turn = ++typing.current;
    if (!text.trim()) {
      setImage("");
      return;
    }
    void typedPng(text.trim(), fontFamily).then((png) => {
      if (turn === typing.current) setImage(png);
    });
  };

  // Drawn with a finger in either box counts as "by touch".
  const sentMethod: Method = method === "typed" ? "typed" : drawnWith === "touch" || method === "touch" ? "touch" : "drawn";
  const tabs: { id: Method; label: string; icon: "keyboard" | "draw" | "touch_app" }[] = [
    { id: "typed", label: words.typed, icon: "keyboard" },
    { id: "drawn", label: words.drawn, icon: "draw" },
    { id: "touch", label: words.touch, icon: "touch_app" },
  ];

  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        if (!image) {
          e.preventDefault();
          setLocal(words.missingSignature);
        } else setLocal("");
      }}
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="hash" value={hash} />
      <input type="hidden" name="method" value={sentMethod} />
      <input type="hidden" name="image" value={image} />
      <Message state={local ? { message: local } : state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-name" className="text-sm font-semibold">
            {words.nameLabel}
          </label>
          <input id="f-name" name="name" autoComplete="name" maxLength={120} defaultValue={v.name ?? ""} className={input} aria-invalid={state.errors?.name ? true : undefined} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-title" className="text-sm font-semibold">
            {words.titleLabel}
          </label>
          <input id="f-title" name="title" autoComplete="organization-title" maxLength={120} defaultValue={v.title ?? ""} className={input} aria-invalid={state.errors?.title ? true : undefined} />
        </div>
      </div>

      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-2 text-sm font-semibold">{words.signHow}</legend>
        <div role="radiogroup" aria-label={words.signHow} className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <label key={tab.id} className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-bold ${method === tab.id ? "border-midnight bg-midnight text-white" : "border-line-strong bg-white text-midnight"}`}>
              <input
                type="radio"
                name="how"
                value={tab.id}
                checked={method === tab.id}
                ref={keepChoice}
                onChange={() => {
                  setMethod(tab.id);
                  setDrawnWith("");
                  if (tab.id === "typed") typedImage(typed);
                  else {
                    typing.current++;
                    setImage("");
                  }
                }}
                className="sr-only"
              />
              <Icon name={tab.icon} size={18} />
              {tab.label}
            </label>
          ))}
        </div>
        {method === "typed" ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="f-typed" className="text-sm font-semibold">
              {words.typedLabel}
            </label>
            <input id="f-typed" name="typed" maxLength={120} value={typed} onChange={(e) => {
                setTyped(e.target.value);
                typedImage(e.target.value);
              }} className={input} autoComplete="off" />
            <span className="text-[13px] text-muted">{words.typedHint}</span>
            <div aria-hidden="true" data-typed-preview="" className="flex min-h-[110px] items-center justify-center rounded-[12px] border border-dashed border-line-strong bg-white px-4 text-[52px] leading-none text-ink" style={{ fontFamily }} dir={lang === "ar" ? "rtl" : "auto"}>
              {typed}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <span className="text-[13px] text-muted">{method === "touch" ? words.touchHint : words.drawHint}</span>
            <Pad
              key={method}
              label={method === "touch" ? words.touchHint : words.drawHint}
              clearLabel={words.clear}
              onChange={(png, pointer) => {
                setImage(png);
                if (pointer) setDrawnWith(pointer);
              }}
            />
          </div>
        )}
      </fieldset>

      <label className="flex items-start gap-2.5 text-[15px]">
        <input type="checkbox" name="agree" value="yes" className="mt-1 h-5 w-5 shrink-0" aria-invalid={state.errors?.agree ? true : undefined} />
        <span>{words.agree}</span>
      </label>
      <Submit className={`${btn.main} h-12 w-full sm:w-fit`} pendingText={words.signing}>
        <Icon name="signature" size={19} />
        {words.submit}
      </Submit>
    </form>
  );
}
