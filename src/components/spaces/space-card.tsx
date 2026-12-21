import type { Space } from "@/types/content";
import { routes } from "@/lib/routes";
import { GuideCard } from "@/components/ui/guide-card";

export function SpaceCard({ space }: { space: Space }) {
  return (
    <GuideCard
      cover
      image={{
        src: `/media/spaces/generated/${space.slug}.png`,
        alt: `${space.name} technology environment`,
      }}
      group={space.group}
      label="SPACE GUIDE"
      caption="ONESPACE environments"
      title={space.name}
      summary={space.summary}
      facts={[
        [
          "Primary application",
          space.activities[0] ?? space.primaryUsers[0] ?? space.name,
        ],
        [
          "Key considerations",
          space.designPriorities.slice(0, 2).join(" \u00b7 ") || space.summary,
        ],
        [
          "Technology requirements",
          space.technologyRequirements.slice(0, 2).join(" \u00b7 ") ||
            "Defined during project review",
        ],
      ]}
      href={routes.space(space.slug)}
      action="View Space"
    />
  );
}
