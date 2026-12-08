"use client";

import { useId, useState, useTransition } from "react";
import { uploadImage } from "@/lib/actions/upload";
import { adminInput } from "./ui";

/** An image URL field with an upload button. Uploads go to Vercel Blob (or public/uploads locally). */
export function ImageInput({
  value,
  onChange,
  label,
  error,
}: {
  value: string;
  onChange: (url: string) => void;
  label: string;
  error?: string;
}) {
  const id = useId();
  const [pending, start] = useTransition();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const message = uploadError ?? error;

  return (
    <div>
      <label htmlFor={`${id}-url`} className="block text-base font-semibold">
        {label}
      </label>
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="grid aspect-[16/10] w-full shrink-0 place-items-center overflow-hidden rounded-control border-2 border-steel-light bg-steel-light sm:w-48">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary uploaded URL
            <img src={value} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <span className="text-sm text-slate">No image</span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            id={`${id}-url`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://… or upload a file"
            className={adminInput}
            aria-invalid={Boolean(message)}
            aria-describedby={message ? `${id}-error` : undefined}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-control border-2 border-ink px-3 py-1.5 text-base font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
              {pending ? "Uploading…" : "Upload image"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                className="sr-only"
                disabled={pending}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setUploadError(null);
                  const data = new FormData();
                  data.set("file", file);
                  start(async () => {
                    const result = await uploadImage(data);
                    if (result.ok && result.url) onChange(result.url);
                    else if (!result.ok) setUploadError(result.message);
                  });
                }}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-base font-semibold text-slate hover:text-ink"
              >
                Remove
              </button>
            )}
          </div>
          {message && (
            <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-danger">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
