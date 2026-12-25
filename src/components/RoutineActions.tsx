import { useEffect, useRef, useState } from "react";
import { BookmarkIcon, CheckIcon, CopyIcon, LinkIcon, PrinterIcon, RefreshIcon } from "./icons";
import { useLanguage } from "../hooks/useLanguage";
import { routineToText } from "../lib/routine";
import type { RoutineEntry } from "../lib/saved-routines";
import { encodeShareHash } from "../lib/share";

interface RoutineActionsProps {
  entry: RoutineEntry;
  isSaved: boolean;
  /** Returns false when the browser could not save the routine. */
  onSave: () => boolean;
  /** Takes the user back to the form, with the answers kept. */
  onEdit: () => void;
}

type Action = "copy" | "share" | "save";

const NOTICE_MS = 8000;

const buttonClass =
  "inline-flex h-10 grow items-center justify-center gap-2 rounded-lg bg-surface px-3.5 text-sm font-semibold text-ink shadow-xs ring-1 ring-line-strong transition ring-inset hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline sm:grow-0";

// Phones have their own share menu, with the user's chats. On a computer,
// copying the link is more direct.
const hasShareMenu = () =>
  "share" in navigator && window.matchMedia("(pointer: coarse)").matches;

export default function RoutineActions({ entry, isSaved, onSave, onEdit }: RoutineActionsProps) {
  const { t } = useLanguage();
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ done?: Action; text: string } | null>(null);
  const noticeTimer = useRef<number | undefined>(undefined);

  // Built before the click, because Safari only lets a page copy or share
  // right after one.
  useEffect(() => {
    let isCurrent = true;
    encodeShareHash(entry).then(
      (hash) => {
        if (isCurrent) setShareLink(`${window.location.origin}/${hash}`);
      },
      () => {} // This browser cannot compress: leave the button out.
    );
    return () => {
      isCurrent = false;
    };
  }, [entry]);

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const showNotice = (text: string, done?: Action) => {
    setNotice({ text, done });
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), NOTICE_MS);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(routineToText(entry.routine));
      showNotice(t.routine.copied, "copy");
    } catch {
      showNotice(t.routine.copyFailed);
    }
  };

  const share = async (url: string) => {
    const contents = entry.request?.observations
      ? `${t.routine.linkContents} ${t.routine.linkNotesWarning}`
      : t.routine.linkContents;

    if (hasShareMenu()) {
      showNotice(contents);
      // It also rejects when the user closes the menu, which is not an error.
      await navigator.share({ title: entry.routine.title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showNotice(`${t.routine.linkCopied} ${contents}`, "share");
    } catch {
      showNotice(t.routine.linkFailed);
    }
  };

  const save = () => {
    if (onSave()) showNotice(t.routine.saved);
    else showNotice(t.routine.saveFailed);
  };

  return (
    <div className="flex flex-wrap gap-2 lg:justify-end">
      {!isSaved && (
        <button type="button" onClick={save} className={buttonClass}>
          <BookmarkIcon className="size-4 text-muted" />
          {t.routine.save}
        </button>
      )}
      <button type="button" onClick={copy} className={buttonClass}>
        {notice?.done === "copy" ? (
          <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
        ) : (
          <CopyIcon className="size-4 text-muted" />
        )}
        {t.routine.copy}
      </button>
      {shareLink && (
        <button type="button" onClick={() => share(shareLink)} className={buttonClass}>
          {notice?.done === "share" ? (
            <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
          ) : (
            <LinkIcon className="size-4 text-muted" />
          )}
          {t.routine.share}
        </button>
      )}
      <button type="button" onClick={() => window.print()} className={buttonClass}>
        <PrinterIcon className="size-4 text-muted" />
        {t.routine.print}
      </button>
      <button type="button" onClick={onEdit} className={buttonClass}>
        <RefreshIcon className="size-4 text-muted" />
        {entry.request ? t.routine.another : t.routine.createYours}
      </button>
      {/* No width of its own, so a long notice does not squeeze the title. */}
      <p role="status" className="w-0 min-w-full text-sm text-pretty text-ink-soft lg:text-right">
        {notice?.text}
      </p>
    </div>
  );
}
