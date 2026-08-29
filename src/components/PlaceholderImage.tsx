import Image from "next/image";
import { getImageSlot, type ImageSlotId } from "@/content/images";
import { assetPath } from "@/lib/site";

/**
 * Renders an image slot — the real photograph when we have one, a correctly
 * sized placeholder when we do not. See CONTENT_SPEC §5.
 *
 * The placeholder reserves exactly the photograph's aspect ratio, so the layout
 * is real now and dropping the file in later causes no reflow. It is decorative
 * and hidden from assistive technology: there is no photograph to describe, and
 * inventing a description of one nobody has seen is how a fabricated caption
 * ships. The visible label names the slot, so it is obvious in a screenshot
 * which asset is still missing.
 */
export function PlaceholderImage({
  id,
  className = "",
  priority = false
}: {
  id: ImageSlotId;
  className?: string;
  priority?: boolean;
}) {
  const slot = getImageSlot(id);

  if (slot.src) {
    return (
      <Image
        className={`slot-image ${className}`.trim()}
        src={assetPath(slot.src)}
        width={slot.width}
        height={slot.height}
        alt={slot.alt ?? ""}
        priority={priority}
      />
    );
  }

  return (
    <div
      className={`image-placeholder ${className}`.trim()}
      data-image-slot={slot.id}
      style={{ aspectRatio: `${slot.width} / ${slot.height}` }}
      role="presentation"
    >
      <span className="image-placeholder__marker">Image to be added</span>
      <span className="image-placeholder__meta">
        {slot.purpose} · {slot.width}×{slot.height}
      </span>
    </div>
  );
}
