"use client";

import type { UploadHandlers } from "@/components/dashboard/attachment-picker";
import { deleteTeamFile, recordTeamUpload } from "@/lib/actions/admin-workspace";

/** Admin-checked upload actions for message attachments sent by our team. */
export function uploadHandlersFor(): UploadHandlers {
  return { record: recordTeamUpload, remove: deleteTeamFile };
}
