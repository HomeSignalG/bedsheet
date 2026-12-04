import type { ReactNode } from "react";
import PlaceholderImage, { type Photo } from "@/components/PlaceholderImage";

/**
 * The large-screen half of a page hero: a photograph occupying the right
 * side of the section, beside the hero copy.
 *
 * The photograph is anchored to the same centered `max-w-6xl` column as the
 * copy, so on wide windows its right edge lines up with the page's content
 * edge instead of drifting to the window edge. Below that width the column
 * is the window, and the photo bleeds to the right edge as before.
 *
 * The frame takes the photograph's own aspect ratio, so the shot fills it
 * exactly — nothing is cropped, and nothing letterboxes. That is what lets
 * `children` be positioned against the photograph itself: an overlay placed
 * on a panel the photo only partly fills ends up on background, pointing at
 * nothing, and does it differently at every viewport width.
 */
export default function HeroPhoto({
  photo,
  children,
}: {
  photo: Photo;
  children?: ReactNode;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-end min-[1152px]:pr-8">
        <div
          className="pointer-events-auto relative w-[46%]"
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
        >
          <PlaceholderImage
            {...photo}
            priority
            bare
            sizes="(min-width: 1152px) 500px, 46vw"
            className="h-full w-full object-cover"
          />
          {children}
        </div>
      </div>
    </div>
  );
}
