import { NotFoundExperience } from "@/components/errors/not-found-experience";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <NotFoundExperience
      links={[
        {
          href: routes.products,
          label: "Product families",
          description: "Explore technology furniture by product type.",
        },
        {
          href: routes.spaces,
          label: "Spaces",
          description: "Find solutions shaped around the room and its users.",
        },
        {
          href: routes.contact,
          label: "Contact ONESPACE",
          description: "Share your project and speak with the right team.",
        },
      ]}
    />
  );
}
