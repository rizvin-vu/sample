"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { History, Layers, LayoutTemplate, Palette, X } from "lucide-react";
import type { z } from "zod";
import {
  publishAction,
  rollbackAction,
  saveDraftAction,
} from "@/app/(dashboard)/dashboard/sites/[siteId]/editor/actions";
import { cn } from "@/lib/cn";
import type { EditorData, HistoryEntry, TemplateWithSchema } from "@/lib/dashboard-data";
import { mergeIntoTemplate } from "@/lib/template-merge";
import {
  businessInfoSchema,
  paletteConfigSchema,
  sectionSchema,
  type PaletteConfig,
  type SectionsSchema,
} from "@/types/template";
import { HistoryPanel } from "./HistoryPanel";
import { PalettesPanel } from "./PalettesPanel";
import { PreviewCanvas, type Viewport } from "./PreviewCanvas";
import type { FieldErrors } from "./SchemaField";
import { BUSINESS_ID, SectionsPanel } from "./SectionsPanel";
import { StudioTopBar, type SaveState } from "./StudioTopBar";
import { TemplatesPanel } from "./TemplatesPanel";
import type { FrameRenderPayload } from "./protocol";
import { setIn, type Path } from "./schema-introspection";

const AUTOSAVE_DELAY_MS = 3000;

type Tab = "sections" | "palettes" | "templates" | "history";

const TABS: { id: Tab; label: string; icon: typeof Layers }[] = [
  { id: "sections", label: "Sections", icon: Layers },
  { id: "palettes", label: "Palettes", icon: Palette },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "history", label: "History", icon: History },
];

interface StudioDoc {
  templateId: string;
  paletteConfig: PaletteConfig;
  sectionsSchema: SectionsSchema;
}

interface Toast {
  id: number;
  tone: "success" | "error" | "info";
  message: string;
  action?: { label: string; href?: string; onClick?: () => void };
}

/** Friendlier messages than zod's defaults for the issues editors actually hit. */
const friendlyError: z.core.$ZodErrorMap = (issue) => {
  if (issue.code === "too_small" && issue.origin === "string") {
    return Number(issue.minimum) <= 1 ? "Required" : `At least ${issue.minimum} characters`;
  }
  if (issue.code === "too_big" && issue.origin === "string") return `At most ${issue.maximum} characters`;
  if (issue.code === "too_small" && issue.origin === "array") return `Add at least ${issue.minimum}`;
  if (issue.code === "invalid_format" && issue.format === "url") return "Enter a full https:// URL";
  if (issue.code === "invalid_format" && issue.format === "email") return "Enter a valid email";
  if (issue.code === "invalid_type" && issue.input === undefined) return "Required";
  return undefined;
};

function collectErrors(issues: z.core.$ZodIssue[], into: FieldErrors) {
  for (const issue of issues) {
    const key = issue.path.join(".");
    into[key] ??= issue.message;
  }
}

function validateDoc(doc: StudioDoc) {
  const businessErrors: FieldErrors = {};
  const sectionErrors: Record<string, FieldErrors> = {};
  let count = 0;

  const business = businessInfoSchema.safeParse(doc.sectionsSchema.businessInfo, { error: friendlyError });
  if (!business.success) {
    collectErrors(business.error.issues, businessErrors);
    count += business.error.issues.length;
  }
  for (const section of doc.sectionsSchema.sections) {
    const result = sectionSchema.safeParse(section, { error: friendlyError });
    if (!result.success) {
      const errors: FieldErrors = {};
      collectErrors(result.error.issues, errors);
      sectionErrors[section.id] = errors;
      count += result.error.issues.length;
    }
  }
  const palette = paletteConfigSchema.safeParse(doc.paletteConfig);
  if (!palette.success) count += palette.error.issues.length;

  return { businessErrors, sectionErrors, count };
}

interface StudioProps {
  site: EditorData["site"];
  liveUrl: string | null;
  initialDraft: EditorData["draft"];
  initialHistory: HistoryEntry[];
  templates: TemplateWithSchema[];
}

export function Studio({ site, liveUrl, initialDraft, initialHistory, templates }: StudioProps) {
  const [doc, setDoc] = useState<StudioDoc>({
    templateId: initialDraft.templateId,
    paletteConfig: initialDraft.paletteConfig,
    sectionsSchema: initialDraft.sectionsSchema,
  });
  const [draftVersion, setDraftVersion] = useState(initialDraft.versionNumber);
  const [history, setHistory] = useState(initialHistory);
  const [liveVersionId, setLiveVersionId] = useState(site.publishedVersionId);

  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [rollbackPendingId, setRollbackPendingId] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>("sections");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scrollRequest, setScrollRequest] = useState<{ sectionId: string; nonce: number } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const docRef = useRef(doc);
  const revision = useRef(0);
  const savedRevision = useRef(0);
  const hasDraftRow = useRef(initialDraft.versionNumber !== null);
  const inFlightSave = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    docRef.current = doc;
  }, [doc]);

  const templatesById = useMemo(() => new Map(templates.map((t) => [t.id, t])), [templates]);
  const templateNames = useMemo(() => Object.fromEntries(templates.map((t) => [t.id, t.name])), [templates]);
  const currentTemplate = templatesById.get(doc.templateId);
  const validation = useMemo(() => validateDoc(doc), [doc]);

  const showToast = useCallback((t: Omit<Toast, "id">) => setToast({ ...t, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.action ? 7000 : 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const update = useCallback((recipe: (current: StudioDoc) => StudioDoc) => {
    setDoc(recipe);
    revision.current += 1;
    setSaveState("dirty");
  }, []);

  /** Saves the latest draft if it changed; resolves to whether the server has the latest content. */
  const flush = useCallback(async (): Promise<boolean> => {
    if (inFlightSave.current) await inFlightSave.current;

    const rev = revision.current;
    if (rev === savedRevision.current && hasDraftRow.current) return true;

    const current = docRef.current;
    if (validateDoc(current).count > 0) {
      setSaveState("invalid");
      return false;
    }

    setSaveState("saving");
    const run = (async () => {
      try {
        const res = await saveDraftAction({
          siteId: site.id,
          templateId: current.templateId,
          paletteConfig: current.paletteConfig,
          sectionsSchema: current.sectionsSchema,
        });
        if (!res.ok) {
          setSaveError(res.error);
          setSaveState("error");
          return false;
        }
        savedRevision.current = rev;
        hasDraftRow.current = true;
        setDraftVersion(res.versionNumber);
        setSaveError(null);
        setSaveState(revision.current === rev ? "saved" : "dirty");
        return true;
      } catch {
        setSaveError("Network error");
        setSaveState("error");
        return false;
      }
    })();
    inFlightSave.current = run;
    try {
      return await run;
    } finally {
      inFlightSave.current = null;
    }
  }, [site.id]);

  // 3s debounced autosave: every edit restarts the timer.
  useEffect(() => {
    if (saveState !== "dirty") return;
    const timer = window.setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [doc, saveState, flush]);

  useEffect(() => {
    const unsafe = saveState !== "saved";
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (unsafe) event.preventDefault();
    }
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void flush();
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [saveState, flush]);

  /* ------------------------------ Edit handlers ----------------------------- */

  const changeBusiness = useCallback(
    (path: Path, value: unknown) =>
      update((d) => ({ ...d, sectionsSchema: setIn(d.sectionsSchema, ["businessInfo", ...path], value) })),
    [update],
  );

  const changeSection = useCallback(
    (index: number, path: Path, value: unknown) =>
      update((d) => ({ ...d, sectionsSchema: setIn(d.sectionsSchema, ["sections", index, ...path], value) })),
    [update],
  );

  const toggleVisible = useCallback(
    (index: number) =>
      update((d) => ({
        ...d,
        sectionsSchema: setIn(d.sectionsSchema, ["sections", index, "visible"], !d.sectionsSchema.sections[index]?.visible),
      })),
    [update],
  );

  const moveSection = useCallback(
    (index: number, direction: -1 | 1) =>
      update((d) => {
        const sections = [...d.sectionsSchema.sections];
        const target = index + direction;
        if (target < 0 || target >= sections.length) return d;
        [sections[index], sections[target]] = [sections[target], sections[index]];
        return { ...d, sectionsSchema: { ...d.sectionsSchema, sections } };
      }),
    [update],
  );

  const selectFromSidebar = useCallback((id: string | null) => {
    setSelectedId(id);
    if (id && id !== BUSINESS_ID) setScrollRequest({ sectionId: id, nonce: Date.now() });
  }, []);

  const selectFromPreview = useCallback((id: string) => {
    setTab("sections");
    setSelectedId(id);
    window.requestAnimationFrame(() =>
      document.getElementById(`studio-section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    );
  }, []);

  const switchTemplate = useCallback(
    (templateId: string) => {
      const to = templatesById.get(templateId);
      if (!to) return;
      const previous = docRef.current;
      const merged = mergeIntoTemplate(
        { paletteConfig: previous.paletteConfig, sectionsSchema: previous.sectionsSchema },
        templatesById.get(previous.templateId),
        to,
      );
      update(() => ({ templateId: to.id, ...merged }));
      setSelectedId(null);
      showToast({
        tone: "info",
        message: `Switched to ${to.name}`,
        action: {
          label: "Undo",
          onClick: () => {
            update(() => previous);
            setToast(null);
          },
        },
      });
    },
    [templatesById, update, showToast],
  );

  /* --------------------------- Publish / rollback --------------------------- */

  async function publish() {
    if (publishing) return;
    setPublishing(true);
    try {
      const saved = await flush();
      if (!saved) {
        showToast({
          tone: "error",
          message: validateDoc(docRef.current).count > 0 ? "Fix the highlighted fields before publishing" : "Couldn't save your latest changes",
        });
        return;
      }
      const res = await publishAction(site.id);
      if (!res.ok) {
        showToast({ tone: "error", message: res.error });
        return;
      }
      setHistory(res.history);
      setLiveVersionId(res.liveVersionId);
      setDraftVersion(res.draftVersionNumber);
      showToast({
        tone: "success",
        message: `v${res.liveVersionNumber} is live`,
        action: liveUrl ? { label: "View site", href: liveUrl } : undefined,
      });
    } catch {
      showToast({ tone: "error", message: "Publish failed. Check your connection and try again." });
    } finally {
      setPublishing(false);
    }
  }

  async function rollback(entry: HistoryEntry) {
    setRollbackPendingId(entry.id);
    try {
      // Persist the current draft first so the audit log keeps what the rollback replaces.
      if (validateDoc(docRef.current).count === 0) await flush();
      const res = await rollbackAction({ siteId: site.id, targetVersionId: entry.id });
      if (!res.ok) {
        showToast({ tone: "error", message: res.error });
        return;
      }
      revision.current += 1;
      savedRevision.current = revision.current;
      hasDraftRow.current = true;
      setDoc(res.draft);
      setSaveState("saved");
      setSaveError(null);
      setHistory(res.history);
      setLiveVersionId(res.liveVersionId);
      setDraftVersion(res.draftVersionNumber);
      setSelectedId(null);
      showToast({
        tone: "success",
        message: `Restored v${res.restoredFromVersionNumber} · live as v${res.liveVersionNumber}`,
        action: liveUrl ? { label: "View site", href: liveUrl } : undefined,
      });
    } catch {
      showToast({ tone: "error", message: "Rollback failed. Try again." });
    } finally {
      setRollbackPendingId(null);
    }
  }

  const payload = useMemo<FrameRenderPayload>(
    () => ({
      siteId: site.id,
      fallbackName: site.name,
      templateAnimationPreset: currentTemplate?.animationPreset ?? "SUBTLE",
      paletteConfig: doc.paletteConfig,
      sectionsSchema: doc.sectionsSchema,
    }),
    [site.id, site.name, currentTemplate?.animationPreset, doc.paletteConfig, doc.sectionsSchema],
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-zinc-100 font-sans text-zinc-900">
      <StudioTopBar
        siteName={site.name}
        liveUrl={liveVersionId ? liveUrl : null}
        viewport={viewport}
        onViewportChange={setViewport}
        mobilePane={mobilePane}
        onMobilePaneChange={setMobilePane}
        saveState={saveState}
        saveError={saveError}
        invalidCount={validation.count}
        onRetrySave={() => void flush()}
        publishing={publishing}
        onPublish={() => void publish()}
      />

      <div className="flex min-h-0 flex-1">
        <aside
          className={cn(
            "min-h-0 w-full flex-col border-r border-zinc-200 bg-zinc-50 lg:flex lg:w-[24rem] lg:shrink-0",
            mobilePane === "edit" ? "flex" : "hidden",
          )}
          aria-label="Customizer"
        >
          <div role="tablist" aria-label="Customizer sections" className="grid shrink-0 grid-cols-4 gap-1 border-b border-zinc-200 bg-white p-1.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition",
                  tab === id ? "bg-indigo-50 text-indigo-700" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="min-h-0 flex-1 overflow-y-auto">
            {tab === "sections" ? (
              <SectionsPanel
                schema={doc.sectionsSchema}
                businessErrors={validation.businessErrors}
                sectionErrors={validation.sectionErrors}
                selectedId={selectedId}
                onSelect={selectFromSidebar}
                onChangeBusiness={changeBusiness}
                onChangeSection={changeSection}
                onToggleVisible={toggleVisible}
                onMove={moveSection}
              />
            ) : null}
            {tab === "palettes" ? (
              <PalettesPanel
                paletteConfig={doc.paletteConfig}
                templateAnimationPreset={currentTemplate?.animationPreset ?? "SUBTLE"}
                onChange={(paletteConfig) => update((d) => ({ ...d, paletteConfig }))}
              />
            ) : null}
            {tab === "templates" ? (
              <TemplatesPanel
                templates={templates}
                currentTemplateId={doc.templateId}
                siteType={site.siteType}
                onSwitch={switchTemplate}
              />
            ) : null}
            {tab === "history" ? (
              <HistoryPanel
                history={history}
                liveVersionId={liveVersionId}
                draftVersionNumber={draftVersion}
                templateNames={templateNames}
                pendingVersionId={rollbackPendingId}
                disabled={rollbackPendingId !== null || publishing}
                onRollback={(entry) => void rollback(entry)}
              />
            ) : null}
          </div>
        </aside>

        <main
          className={cn("min-h-0 min-w-0 flex-1 lg:block", mobilePane === "preview" ? "block" : "hidden")}
          aria-label="Preview"
        >
          <PreviewCanvas
            payload={payload}
            viewport={viewport}
            selectedSectionId={selectedId}
            scrollRequest={scrollRequest}
            onSelectSection={selectFromPreview}
          />
        </main>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium shadow-xl",
                toast.tone === "error" ? "bg-red-600 text-white" : "bg-zinc-900 text-white",
              )}
              role={toast.tone === "error" ? "alert" : "status"}
            >
              <span>{toast.message}</span>
              {toast.action ? (
                toast.action.href ? (
                  <a
                    href={toast.action.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold transition hover:bg-white/25"
                  >
                    {toast.action.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={toast.action.onClick}
                    className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold transition hover:bg-white/25"
                  >
                    {toast.action.label}
                  </button>
                )
              ) : null}
              <button type="button" onClick={() => setToast(null)} className="text-white/60 transition hover:text-white" aria-label="Dismiss">
                <X className="size-4" aria-hidden />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
