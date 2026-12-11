"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Field, FormAlert, inputClass } from "@/components/auth/fields";
import { Avatar } from "@/components/dashboard/user-menu";
import { Button } from "@/components/ui/button";
import { recordUpload, updateProfile } from "@/lib/actions/workspace";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import { uploadFile, type StorageInfo } from "@/lib/upload-client";

type Props = {
  user: { id: string; name: string; businessName: string | null; image: string | null };
  storage: StorageInfo;
};

const imageTypes = "image/png,image/jpeg,image/webp,image/gif";

export function ProfileForm({ user, storage }: Props) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name);
  const [business, setBusiness] = useState(user.businessName ?? "");
  const [image, setImage] = useState(user.image);
  const [avatarFileId, setAvatarFileId] = useState<number | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = name !== user.name || business !== (user.businessName ?? "") || avatarFileId !== null || removeAvatar;
  useUnsavedChanges(dirty, "Your profile changes aren't saved. Leave anyway?");

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!imageTypes.split(",").includes(file.type))
      return setError("Use a PNG, JPG, WebP or GIF image for your photo.");
    if (file.size > 5 * 1024 * 1024) return setError("Photos can be up to 5 MB.");
    setProgress(0);
    try {
      const uploaded = await uploadFile(file, {
        storage,
        clientId: user.id,
        projectId: null,
        kind: "attachment",
        onProgress: setProgress,
        record: recordUpload,
      });
      setAvatarFileId(uploaded.id);
      setRemoveAvatar(false);
      setImage(`/api/files/${uploaded.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That photo didn't upload. Try again.");
    } finally {
      setProgress(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setNameError("Enter your name.");
    startTransition(async () => {
      const result = await updateProfile({ name, businessName: business, avatarFileId, removeAvatar });
      if (!result.ok) return setError(result.message);
      setAvatarFileId(null);
      setRemoveAvatar(false);
      toast.success("Profile saved");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} method="post" noValidate className="space-y-6">
      {error && <FormAlert>{error}</FormAlert>}

      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={name || user.name} image={image} className="size-18 text-xl" />
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              loading={progress !== null}
              disabled={storage.mode === "off"}
              onClick={() => fileInput.current?.click()}
            >
              {progress !== null ? `Uploading ${progress}%` : image ? "Change photo" : "Add a photo"}
            </Button>
            {image && progress === null && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setImage(null);
                  setAvatarFileId(null);
                  setRemoveAvatar(true);
                }}
              >
                Remove
              </Button>
            )}
          </div>
          <p className="text-sm text-muted">
            {storage.mode === "off" ? "Photo uploads aren't set up yet." : "A square image works best. Up to 5 MB."}
          </p>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept={imageTypes}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => pickPhoto(e.target.files?.[0])}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="profile-name" error={nameError}>
          <input
            id="profile-name"
            name="name"
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameError(null);
            }}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? "profile-name-error" : undefined}
            className={inputClass}
          />
        </Field>
        <Field label="Business name" htmlFor="profile-business" hint="Shown on your invoices.">
          <input
            id="profile-business"
            name="organization"
            autoComplete="organization"
            maxLength={160}
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            aria-describedby="profile-business-hint"
            className={inputClass}
          />
        </Field>
      </div>

      <div className="flex items-center gap-4">
        <Button type="submit" loading={pending} disabled={!dirty || progress !== null}>
          Save profile
        </Button>
        {dirty && !pending && <span className="text-sm text-muted">Unsaved changes</span>}
      </div>
    </form>
  );
}
