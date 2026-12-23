/**
 * Scroll position of the next section, or null to let the browser scroll.
 * Sections taller than the screen scroll normally until their edge.
 * @param {{ top: number, height: number }[]} sections
 * @param {number} top
 * @param {number} height
 * @param {number} direction 1 or -1
 * @returns {number | null}
 */
export function sectionTarget(sections, top, height, direction) {
  const index = Math.max(
    0,
    sections.findLastIndex((s) => s.top <= top + 2),
  );
  const current = sections[index];
  const target = sections[index + direction];
  // Ignore a few overflowing pixels, so the page does not move in tiny steps.
  const edge = height * 0.08;
  if (!current) return null;
  if (direction > 0 && top + height < current.top + current.height - edge)
    return null;
  if (direction < 0 && top > current.top + edge) return null;
  if (!target) return null;
  return direction > 0 || target.height <= height + edge
    ? target.top
    : target.top + target.height - height;
}
