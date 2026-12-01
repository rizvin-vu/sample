"use client";

import { ChevronDown, ChevronUp, ImageOff, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  arrayBounds,
  cloneWithFreshIds,
  createDefault,
  defOf,
  enumOptions,
  humanize,
  isImageObject,
  isLiteralUnion,
  numberBounds,
  pathKey,
  stringBounds,
  unwrap,
  type Path,
  type Schema,
} from "./schema-introspection";

export type FieldErrors = Record<string, string>;
export type FieldChange = (path: Path, value: unknown) => void;

/** Internal identifiers are managed by the Studio, never edited by hand. */
const HIDDEN_KEYS = new Set(["id"]);

const inputClass =
  "block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 aria-[invalid=true]:border-red-400 aria-[invalid=true]:ring-red-500/10";

interface FieldProps {
  schema: Schema;
  value: unknown;
  path: Path;
  fieldKey: string | number;
  onChange: FieldChange;
  errors: FieldErrors;
}

function FieldShell({
  id,
  label,
  error,
  hint,
  children,
  action,
}: {
  id?: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-zinc-600">
          {label}
        </label>
        {action}
      </div>
      {children}
      {error ? <p className="text-[11px] leading-tight text-red-600">{error}</p> : null}
      {!error && hint ? <p className="text-[11px] leading-tight text-zinc-400">{hint}</p> : null}
    </div>
  );
}

function toLocalInput(iso: unknown): string {
  if (typeof iso !== "string") return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function SchemaField(props: FieldProps) {
  const { schema, value, path, fieldKey, onChange, errors } = props;
  const { schema: inner, optional } = unwrap(schema);
  const def = defOf(inner);
  const id = `f-${pathKey(path)}`;
  const label = humanize(fieldKey);
  const error = errors[pathKey(path)];

  if (def.type === "string") {
    const { max } = stringBounds(inner);
    const strValue = typeof value === "string" ? value : "";
    const set = (v: string) => onChange(path, optional && v === "" ? undefined : v);

    if (def.format === "datetime") {
      return (
        <FieldShell id={id} label={label} error={error} hint={optional ? "Optional" : undefined}>
          <input
            id={id}
            type="datetime-local"
            value={toLocalInput(value)}
            onChange={(e) =>
              onChange(path, e.target.value ? new Date(e.target.value).toISOString() : optional ? undefined : "")
            }
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
        </FieldShell>
      );
    }

    const multiline = (max ?? 0) > 160;
    const type = def.format === "email" ? "email" : def.format === "url" ? "url" : fieldKey === "whatsapp" || fieldKey === "phone" ? "tel" : "text";
    return (
      <FieldShell
        id={id}
        label={label}
        error={error}
        hint={fieldKey === "href" ? "https://…, /page, #section, mailto: or tel:" : optional ? "Optional" : undefined}
      >
        {multiline ? (
          <textarea
            id={id}
            value={strValue}
            maxLength={max}
            rows={3}
            onChange={(e) => set(e.target.value)}
            aria-invalid={Boolean(error)}
            className={cn(inputClass, "resize-y leading-relaxed")}
          />
        ) : (
          <input
            id={id}
            type={type}
            value={strValue}
            maxLength={max}
            onChange={(e) => set(e.target.value)}
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
        )}
      </FieldShell>
    );
  }

  if (def.type === "number") {
    const { min, max } = numberBounds(inner);
    const isPaise = typeof fieldKey === "string" && fieldKey.endsWith("Paise");
    const num = typeof value === "number" ? value : undefined;
    return (
      <FieldShell id={id} label={label} error={error} hint={optional ? "Optional" : undefined}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={num === undefined ? "" : isPaise ? num / 100 : num}
          min={isPaise ? 0 : min}
          max={isPaise ? undefined : max}
          step={isPaise ? 0.01 : 1}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === "") return onChange(path, optional ? undefined : 0);
            const parsed = Number(raw);
            if (!Number.isFinite(parsed)) return;
            onChange(path, isPaise ? Math.round(parsed * 100) : Math.round(parsed));
          }}
          aria-invalid={Boolean(error)}
          className={inputClass}
        />
      </FieldShell>
    );
  }

  if (def.type === "boolean") {
    return (
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md py-1">
        <span className="text-xs font-medium text-zinc-600">{label}</span>
        <input
          type="checkbox"
          checked={value === true}
          onChange={(e) => onChange(path, e.target.checked)}
          className="peer sr-only"
        />
        <span className="relative h-5 w-9 rounded-full bg-zinc-300 transition peer-checked:bg-indigo-600 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500/40 after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4" />
      </label>
    );
  }

  if (def.type === "enum" || isLiteralUnion(inner)) {
    const options = enumOptions(inner);
    return (
      <FieldShell id={id} label={label} error={error}>
        <select
          id={id}
          value={value === undefined ? "" : String(value)}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === "") return onChange(path, undefined);
            const match = options.find((o) => String(o) === raw);
            onChange(path, match);
          }}
          aria-invalid={Boolean(error)}
          className={inputClass}
        >
          {optional ? <option value="">None</option> : null}
          {options.map((o) => (
            <option key={String(o)} value={String(o)}>
              {typeof o === "string" ? humanize(o) : o}
            </option>
          ))}
        </select>
      </FieldShell>
    );
  }

  if (def.type === "object") {
    if (value === undefined) {
      return optional ? (
        <button
          type="button"
          onClick={() => onChange(path, createDefault(inner, fieldKey))}
          className="flex w-full items-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-2.5 py-2 text-xs font-medium text-zinc-600 transition hover:border-indigo-400 hover:text-indigo-600"
        >
          <Plus className="size-3.5" aria-hidden /> Add {label.toLowerCase()}
        </button>
      ) : null;
    }
    const remove = optional ? (
      <button
        type="button"
        onClick={() => onChange(path, undefined)}
        className="text-[11px] font-medium text-zinc-400 transition hover:text-red-600"
      >
        Remove
      </button>
    ) : undefined;

    if (isImageObject(inner)) return <ImageField {...props} label={label} action={remove} />;

    return (
      <fieldset className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50/60 p-3">
        <div className="flex items-center justify-between">
          <legend className="float-left text-xs font-semibold text-zinc-700">{label}</legend>
          {remove}
        </div>
        <div className="clear-both space-y-3">
          <ObjectFields schema={inner} value={value} path={path} onChange={onChange} errors={errors} />
        </div>
        {error ? <p className="text-[11px] text-red-600">{error}</p> : null}
      </fieldset>
    );
  }

  if (def.type === "array") return <ArrayField {...props} schema={inner} label={label} error={error} />;

  return null;
}

export function ObjectFields({
  schema,
  value,
  path,
  onChange,
  errors,
}: {
  schema: Schema;
  value: unknown;
  path: Path;
  onChange: FieldChange;
  errors: FieldErrors;
}) {
  const shape = defOf(schema).shape ?? {};
  const obj = (value ?? {}) as Record<string, unknown>;
  return (
    <>
      {Object.entries(shape)
        .filter(([key]) => !HIDDEN_KEYS.has(key))
        .map(([key, child]) => (
          <SchemaField
            key={key}
            schema={child}
            value={obj[key]}
            path={[...path, key]}
            fieldKey={key}
            onChange={onChange}
            errors={errors}
          />
        ))}
    </>
  );
}

function ImageField({
  value,
  path,
  onChange,
  errors,
  label,
  action,
}: FieldProps & { label: string; action?: React.ReactNode }) {
  const image = (value ?? {}) as { src?: string; alt?: string };
  const [broken, setBroken] = useState<string | null>(null);
  const srcError = errors[pathKey([...path, "src"])];
  const id = `f-${pathKey([...path, "src"])}`;

  return (
    <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50/60 p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-700">{label}</span>
        {action}
      </div>
      <div className="flex gap-2.5">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-md border border-zinc-200 bg-white">
          {image.src && broken !== image.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.src}
              alt=""
              className="size-full object-cover"
              onError={() => setBroken(image.src ?? null)}
            />
          ) : (
            <ImageOff className="size-5 text-zinc-300" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            id={id}
            type="url"
            aria-label={`${label} URL`}
            value={image.src ?? ""}
            placeholder="https://images.unsplash.com/…"
            onChange={(e) => onChange([...path, "src"], e.target.value)}
            aria-invalid={Boolean(srcError)}
            className={inputClass}
          />
          <input
            type="text"
            aria-label={`${label} alt text`}
            value={image.alt ?? ""}
            maxLength={200}
            placeholder="Describe the image (alt text)"
            onChange={(e) => onChange([...path, "alt"], e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      {srcError ? <p className="text-[11px] text-red-600">{srcError}</p> : null}
    </div>
  );
}

function itemTitle(item: unknown, index: number): string {
  if (typeof item === "string") return item || `Item ${index + 1}`;
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    for (const key of ["title", "label", "author", "name", "value", "day", "platform", "quote"]) {
      if (typeof o[key] === "string" && o[key]) return String(o[key]);
    }
    const image = o.image as { alt?: string } | undefined;
    if (image?.alt) return image.alt;
  }
  return `Item ${index + 1}`;
}

function ArrayField({
  schema,
  value,
  path,
  onChange,
  errors,
  label,
  error,
}: FieldProps & { label: string; error?: string }) {
  const element = defOf(schema).element as Schema;
  const { min, max } = arrayBounds(schema);
  const items = Array.isArray(value) ? value : [];
  const elementType = defOf(unwrap(element).schema).type;
  const isPrimitive = elementType === "string" || elementType === "number";
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(path, next);
    if (openIndex === from) setOpenIndex(to);
  };
  const remove = (index: number) => {
    onChange(
      path,
      items.filter((_, i) => i !== index),
    );
    setOpenIndex(null);
  };
  const add = () => {
    const nextItem = items.length > 0 ? cloneWithFreshIds(items[items.length - 1]) : createDefault(element);
    onChange(path, [...items, nextItem]);
    setOpenIndex(items.length);
  };

  const controls = (index: number) => (
    <div className="flex shrink-0 items-center">
      <button
        type="button"
        onClick={() => move(index, index - 1)}
        disabled={index === 0}
        className="rounded p-1 text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700 disabled:opacity-30"
        aria-label="Move up"
      >
        <ChevronUp className="size-3.5" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => move(index, index + 1)}
        disabled={index === items.length - 1}
        className="rounded p-1 text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700 disabled:opacity-30"
        aria-label="Move down"
      >
        <ChevronDown className="size-3.5" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => remove(index)}
        disabled={items.length <= min}
        className="rounded p-1 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
        aria-label="Remove"
      >
        <Trash2 className="size-3.5" aria-hidden />
      </button>
    </div>
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-700">{label}</span>
        <span className="text-[11px] tabular-nums text-zinc-400">
          {items.length}
          {max ? ` / ${max}` : ""}
        </span>
      </div>

      <ul className="space-y-1.5">
        {items.map((item, index) =>
          isPrimitive ? (
            <li key={index} className="flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <SchemaField
                  schema={element}
                  value={item}
                  path={[...path, index]}
                  fieldKey={index}
                  onChange={onChange}
                  errors={errors}
                />
              </div>
              <div className="pt-5">{controls(index)}</div>
            </li>
          ) : (
            <li key={index} className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
              <div className="flex items-center gap-1 pl-2.5 pr-1">
                <button
                  type="button"
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  aria-expanded={openIndex === index}
                  className="flex min-w-0 flex-1 items-center gap-1.5 py-2 text-left text-xs font-medium text-zinc-800"
                >
                  <ChevronDown
                    className={cn("size-3.5 shrink-0 text-zinc-400 transition", openIndex === index && "rotate-180")}
                    aria-hidden
                  />
                  <span className="truncate">{itemTitle(item, index)}</span>
                  {Object.keys(errors).some((k) => k.startsWith(`${pathKey([...path, index])}.`)) ? (
                    <span className="size-1.5 shrink-0 rounded-full bg-red-500" aria-label="Has errors" />
                  ) : null}
                </button>
                {controls(index)}
              </div>
              {openIndex === index ? (
                <div className="space-y-3 border-t border-zinc-100 p-2.5">
                  {elementType === "object" && !isImageObject(unwrap(element).schema) ? (
                    <ObjectFields
                      schema={unwrap(element).schema}
                      value={item}
                      path={[...path, index]}
                      onChange={onChange}
                      errors={errors}
                    />
                  ) : (
                    <SchemaField
                      schema={element}
                      value={item}
                      path={[...path, index]}
                      fieldKey={index}
                      onChange={onChange}
                      errors={errors}
                    />
                  )}
                </div>
              ) : null}
            </li>
          ),
        )}
      </ul>

      {max === undefined || items.length < max ? (
        <button
          type="button"
          onClick={add}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-indigo-400 hover:text-indigo-600"
        >
          <Plus className="size-3.5" aria-hidden /> Add {isPrimitive ? "item" : label.toLowerCase().replace(/s$/, "")}
        </button>
      ) : null}
      {error ? <p className="text-[11px] text-red-600">{error}</p> : null}
    </div>
  );
}
