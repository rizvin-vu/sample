import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import type { SectionPropsOf } from "@/types/template";
import { Container, SectionHeader, SectionImage, cn, sectionPadding } from "./shared";

type GalleryItem = SectionPropsOf<"PORTFOLIO_GALLERY">["items"][number];

function GalleryTile({ item, masonry }: { item: GalleryItem; masonry: boolean }) {
  const inner = (
    <figure className="group relative overflow-hidden rounded-site border border-border bg-surface">
      <SectionImage
        src={item.image.src}
        alt={item.image.alt || item.title || ""}
        className={cn(
          "w-full object-cover transition duration-700 group-hover:scale-105",
          masonry ? "h-auto" : "aspect-square",
        )}
      />
      {item.title || item.category ? (
        <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent p-4 text-white transition duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          {item.category ? (
            <p className="text-[11px] font-semibold tracking-[0.2em] text-white/70 uppercase">{item.category}</p>
          ) : null}
          {item.title ? <p className="mt-1 font-display text-lg font-semibold">{item.title}</p> : null}
        </figcaption>
      ) : null}
    </figure>
  );

  if (!item.href) return inner;
  const external = /^https?:\/\//i.test(item.href);
  return (
    <a href={item.href} className="block" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {inner}
    </a>
  );
}

export function PortfolioGallery({ sectionId, props }: SectionComponentProps<"PORTFOLIO_GALLERY">) {
  const masonry = props.layout === "masonry";

  return (
    <MotionSection id={sectionId} className={sectionPadding}>
      <Container>
        <SectionHeader eyebrow={props.eyebrow} heading={props.heading} subheading={props.subheading} />
        <div
          className={cn(
            "mt-12",
            masonry ? "columns-1 gap-4 sm:columns-2 lg:columns-3" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {props.items.map((item, index) => (
            <MotionItem key={`${item.image.src}-${index}`} className={cn(masonry && "mb-4 break-inside-avoid")}>
              <GalleryTile item={item} masonry={masonry} />
            </MotionItem>
          ))}
        </div>
      </Container>
    </MotionSection>
  );
}
