import type { Product } from "@/types/content";
import renderGallery from "@/content/product-render-gallery.json";
import { studioViews } from "@/content/media";
import { getProductImage } from "@/lib/products/media";
import {
  getRelatedStorefrontProducts,
  getStorefrontProductDetail,
} from "@/lib/cms/wordpress-products";
import { productToAccessories, productToSpaces } from "@/content/relationships";
import { spaces, accessories } from "@/content";
import { ProductJsonLd } from "@/components/seo/json-ld";
import { ProductFaqSection } from "@/components/products/showcase/product-faq";
import { showcaseModels } from "@/content/product-3d";
import { Banner, Contact } from "./layout-parts";
import { SectionLinks } from "./section-links";
import { ProductOverview } from "./overview";
import {
  ProductSpecs,
  ProjectDownloads,
  huddleSpecs,
} from "./product-sections";
import { Studio } from "./studio";
import { Features } from "./features";
import { DetailGallery } from "./detail-gallery";
import { Accessories } from "./accessories";
import { SpaceGallery } from "./space-gallery";
import { RelatedCarousel } from "./related-carousel";
import { SeoContent } from "./seo-content";
import { huddleText, huddleQuestions } from "./huddle";
import type { BannerModel } from "./banner-models";
import styles from "./preview.module.css";
import copy from "./product-copy.json";
import pins from "./hotspots.json";

const plans: Record<string, [string, string, string, string]> = {
  "presentation-stations": [
    "Speaker position",
    "Microphone and control reach",
    "Mark where the speaker stands and check the view of the audience from that point.",
    "Include the laptop, microphone, document camera and room controls in the equipment list. Check which cables need to reach the floor box.",
  ],
  "display-stands": [
    "Screen position",
    "Display size, weight and mounting pattern",
    "Measure the view from the closest seat and from the back row. Check that text at the bottom of the screen remains visible.",
    "Send the display model and mounting drawing with the room plan. Mark the camera, speakers and source devices so the team can check clearance around the screen.",
  ],
  "mobile-av-carts": [
    "Travel route",
    "Assembled width and turning space",
    "Measure doors, lift openings and tight turns between rooms. Include the display and anything that projects beyond the base.",
    "Identify a parking position and power outlet in each room. Decide which cables stay on the cart and which need to disconnect before moving it.",
  ],
  "technology-credenzas": [
    "Cabinet layout",
    "Device depth and ventilation",
    "Measure each device with the plugs connected. Allow room behind it for cable bends and check the required ventilation gaps.",
    "Draw the door swing and service area on the floor plan. A technician should be able to reach the rear connections without dismantling adjacent furniture.",
  ],
  "collaboration-tables": [
    "Seating layout",
    "Chair clearance and connection points",
    "Mark each chair on the floor plan. Check the view of the screen from the closest seat and allow enough space for people to pass behind occupied chairs.",
    "List the devices that need power during a meeting. Mark floor outlets and the location of the room display before choosing tabletop connection points.",
  ],
  "learning-furniture": [
    "Teaching layout",
    "Working area and access to power",
    "Sketch the activities that take place during a typical lesson. Allow space for teaching materials as well as laptops and other devices.",
    "Compare the layout during individual tasks and group work. Mark where instructors need to circulate and where cables could cross those paths.",
  ],
  "interactive-kiosks": [
    "Visitor approach",
    "Screen reach and device cutouts",
    "Walk the route a first-time visitor will take. Check sightlines, screen reflections and the space available for someone to stop and use the kiosk.",
    "Test the main interaction from start to finish. Share the screen model and the dimensions of any reader, printer or other peripheral with the design team.",
  ],
  "room-control-scheduling": [
    "Control position",
    "Device size and cable exit",
    "Check the panel from the position where people will use it. Test whether they can reach every control and read the screen without glare.",
    "Send the device drawing with the connector positions marked. Include any protective case and allow space for the power or network lead.",
  ],
  "av-equipment-enclosures": [
    "Hardware layout",
    "Connector clearance and airflow",
    "Prepare an equipment schedule with dimensions, cable entry points and ventilation requirements for each device.",
    "Plan how the largest unit will be removed for service. Check the entire removal path, including the space needed to release cables.",
  ],
  "media-walls-space-dividers": [
    "Room zones",
    "Sightlines and circulation",
    "Map the areas people need to see across and the areas that need separation. Check the route between zones at the busiest time of day.",
    "Mark nearby doors, lighting and service points. If a display is part of the plan, include its size, weight and connection drawing.",
  ],
  "technical-workstations": [
    "Operator reach",
    "Screen positions and device footprint",
    "Start with the tasks an operator performs most often. Put the primary screen ahead of the seat and position frequently used controls within easy reach.",
    "Draw the equipment at its actual size, including stands and connectors. Allow space for maintenance without interrupting the neighbouring workstation.",
  ],
};
// Only use bundled copies for known, content-hashed WordPress renders.
const bundledRenders = new Map(
  Object.values(renderGallery)
    .flat()
    .map(({ src }) => [src, "/onespace-renders/" + src.split("/").pop()]),
);
const supplied = [
  "frame",
  "check",
  "way",
  "move",
  "move-edu",
  "mediawall-mobile",
  "touch",
  "vista-duo",
];
const keyFor = (slug: string) => (slug === "huddle-table" ? "huddle" : slug);
const modelPath = (key: string) =>
  [
    "core",
    "core-compact",
    "flexi-desk-type-01",
    "flexi-desk-type-02",
    "forum-d",
    "forum-e",
    "forum-h",
    "forum-q",
    "forum-t",
    "forum-x",
    "forum-y",
  ].includes(key)
    ? "/models/web/" + key + ".glb"
    : key === "huddle"
      ? "/models/web/huddle-table.glb"
      : key in pins
        ? (["way", "vista-duo"].includes(key)
            ? "/design-test/models/"
            : "/models/web/") +
          key +
          ".glb"
        : "";
const viewPath = (key: string, view: string) =>
  "/media/product-views/" + key + "-" + view + ".webp";

export function productImage(product: Product) {
  const key = keyFor(product.slug);
  const fallback = getProductImage(product);
  if (
    fallback?.kind === "image" &&
    (fallback.src.includes("/onespace-" + key + "-poster.") ||
      fallback.src.includes("/onespace-renders/"))
  )
    return fallback;
  const src =
    studioViews[key]?.hero ??
    (key === "huddle"
      ? "/design-test/huddle-standard.webp"
      : supplied.includes(key)
        ? "/media/product-views/" + key + ".webp"
        : key in pins
          ? viewPath(key, "hero")
          : null);
  if (src) return { src, alt: product.name + " product view" };
  return fallback?.kind === "image" ? fallback : undefined;
}

export async function ProductExperiencePage({
  product,
  family,
}: {
  product: Product;
  family: string;
}) {
  const { slug } = product,
    key = keyFor(slug),
    huddle = key === "huddle";
  const name = huddle ? "HUDDLE" : product.name;
  const { detail, gallery, experience } =
    await getStorefrontProductDetail(product);
  const editorial = copy[key as keyof typeof copy];
  const intro =
    ("wordpress" in product && detail.introduction) ||
    editorial?.intro ||
    detail.introduction ||
    product.summary;
  const [topic, check, planning, connections] = plans[product.family] ?? [
    "Room layout",
    "Equipment list",
    product.overview,
    product.summary,
  ];
  const managed =
    experience.models.find((m) => m.id === key)?.model ??
    (experience.models.length <= 1 ? experience.model : null);
  const local = modelPath(key);
  const src = managed?.src || local;
  const linked = productImage(product);
  const image =
    managed?.poster ||
    (local ? linked?.src : detail.heroMedia) ||
    linked?.src ||
    detail.heroMedia;
  const alt = managed?.poster
    ? name + " " + (editorial?.title || family)
    : linked?.alt || detail.heroAlt || name;
  const sources: Record<string, string> =
    studioViews[key] ??
    (huddle
      ? Object.fromEntries(
          showcaseModels["huddle-table"].views.map((v) => [v.key, v.src]),
        )
      : local
        ? {
            hero: viewPath(key, "hero"),
            front: viewPath(key, "front"),
            rear: viewPath(key, "rear"),
          }
        : {});
  const views = Object.fromEntries(
    Object.entries(sources).map(([angle, url]) => [
      angle,
      bundledRenders.get(url) ?? url,
    ]),
  );
  const hotspots = managed?.hotspots.length
    ? managed.hotspots
    : huddle
      ? showcaseModels["huddle-table"].hotspots
      : (pins[key as keyof typeof pins] ?? []).map((pin, i) => ({
          ...pin,
          id: "part-" + i,
          order: i + 1,
        }));
  const featureCopy =
    !hotspots.length && product.keyFeatures.length >= 2
      ? [
          { title: product.keyFeatures[0]!, description: planning },
          { title: product.keyFeatures[1]!, description: connections },
        ]
      : hotspots.length
        ? hotspots.map((h) => ({
            title: h.id === "rail" ? "Foot rail" : h.title,
            description: h.description,
          }))
        : detail.featureStories
            .filter(
              (s) =>
                s.title &&
                s.explanation &&
                ![
                  "Technology integration",
                  "Adaptable accessories",
                  "Equipment and cable access",
                ].includes(s.title),
            )
            .slice(0, 3)
            .map((s) => ({ title: s.title, description: s.explanation }));
  const model: BannerModel = {
    name,
    category: family,
    kind: editorial?.title || product.descriptor,
    src,
    poster: image,
    views,
    hotspots,
    finishes:
      local && key in pins
        ? [["corian", "corian.001"], ["ral 9005"]]
        : [[], []],
    features: [
      huddle
        ? {
            title: "Team meetings",
            description:
              "Keep a shared drawing on screen while everyone works from their own notes.",
          }
        : { title: topic, description: product.summary },
      ...featureCopy,
      ...(featureCopy.length < 2
        ? [
            { title: "Room fit", description: planning },
            { title: "Equipment", description: connections },
          ]
        : []),
    ],
  };
  const publishedRenders = gallery.filter((g) =>
    g.src.includes("/onespace-renders/"),
  );
  const renders = publishedRenders.length
    ? publishedRenders
    : (renderGallery[key as keyof typeof renderGallery] ?? []);
  const photos = renders.length
    ? renders.map((g) => ({
        file: bundledRenders.get(g.src) ?? g.src,
        title: g.label || name,
        alt: g.alt || name,
      }))
    : (huddle
        ? [
            {
              file:
                gallery.find((g) => g.label === "Alternate view")?.src ||
                "/design-test/huddle-alternate.webp",
              title: "HUDDLE collaboration table",
              alt: "Rounded worktop and silver foot rail",
            },
            {
              file: "/media/products/3d/huddle-table/detail-screen.webp",
              title: "Display and camera",
              alt: "Camera centred above the HUDDLE screen",
            },
            {
              file: "/media/products/3d/huddle-table/detail-modules.webp",
              title: "Tabletop connections",
              alt: "Circular modules along the centre of the worktop",
            },
          ]
        : [
            { file: image, title: name, alt },
            ...Object.entries(views)
              .filter(([v]) => v !== "hero")
              .map(([v, file]) => ({
                file,
                title: v === "front" ? "Front view" : "Rear view",
                alt: name + " " + v + " view",
              })),
          ]
      )
        .concat(
          gallery
            .filter(
              (g) =>
                g.src.startsWith("https://") &&
                (!local ||
                  g.label === "Alternate view" ||
                  product.dataStatus === "verified"),
            )
            .map((g) => ({
              file: g.src,
              title: g.label || name,
              alt: g.alt || name,
            })),
        )
        .filter(
          (p, i, a) => p.file && a.findIndex((q) => p.file === q.file) === i,
        );
  const rooms = (
    product.supportedSpaces.length
      ? product.supportedSpaces
      : (productToSpaces[key] ?? [])
  ).filter((slug) => spaces.some((s) => s.slug === slug));
  const groups = (
    product.compatibleAccessories.length
      ? product.compatibleAccessories
      : (productToAccessories[key] ?? [])
  )
    .map((id) => accessories.find((a) => a.slug === id || a.id === id)?.slug)
    .filter((v): v is string => !!v);
  const verified = product.technicalSpecifications.flatMap((g) =>
    g.items
      .filter((i) => i.verified && i.value && product.dataStatus === "verified")
      .map((i) => [
        i.label,
        [i.value, i.unit].filter(Boolean).join(" "),
        i.note || g.name,
      ]),
  );
  const specs = [
    ...verified,
    ...(huddle
      ? huddleSpecs
      : [
          ["Product", editorial?.title || family, check],
          ["Layout", topic, editorial?.answer || planning],
          [
            "Equipment",
            product.keyFeatures[0] || "Project requirements",
            connections,
          ],
        ]),
  ];
  const stats = huddle
    ? [
        ["Display", "End panel"],
        ["Worktop", "Rounded"],
        ["Base", "Pedestal"],
        ["Foot rail", "Curved"],
      ]
    : [
        ["Room types", String(rooms.length)],
        ["Accessory groups", String(groups.length)],
        ["Gallery views", String(photos.length)],
        ...(src ? [["Interactive view", "360°"]] : []),
      ].filter(([, v]) => v !== "0");
  const files = [
    ...experience.documents.map((doc) => [doc.title, doc.href, doc.format]),
    ...product.downloads
      .filter((d) => d.file)
      .map((d) => [d.title, d.file, d.fileFormat]),
    ...(huddle
      ? [
          [
            "HUDDLE room layout checklist",
            "/planning/huddle-layout.csv",
            "CSV",
          ],
          ["HUDDLE equipment list", "/planning/huddle-equipment.csv", "CSV"],
        ]
      : [
          [
            name + " planning checklist",
            "/product/" + slug + "/checklist",
            "CSV",
          ],
        ]),
  ];
  const related = (
    await getRelatedStorefrontProducts(
      product,
      experience.relatedSlugs.length
        ? experience.relatedSlugs
        : huddle
          ? ["forum-d", "forum-q", "forum-t"]
          : [],
      6,
    )
  )
    .flatMap((item) => {
      const shot = productImage(item);
      if (!shot || keyFor(item.slug) === key || item.slug === "huddle-table")
        return [];
      return [
        {
          slug: item.slug,
          name: item.name,
          src: shot.src,
          alt: shot.alt || item.name,
          use: copy[item.slug as keyof typeof copy]?.title || item.name,
          detail: item.summary,
        },
      ];
    })
    .slice(0, 3);
  const question = editorial?.question || "How do I plan for " + name + "?";
  const faq = huddle
    ? huddleQuestions
    : [
        { question, answer: editorial?.answer || planning + " " + connections },
        {
          question: "What should I send for a " + name + " quote?",
          answer:
            "Send the floor plan, quantity, installation location and target date. Include " +
            check.toLowerCase() +
            " so the team can review your layout.",
        },
        {
          question: "Is the equipment shown with " + name + " included?",
          answer:
            "The images illustrate a possible setup. Check the itemised quote for the furniture, devices, accessories and installation included in your order.",
        },
      ];
  const hidden = [
    ...(!src ? ["design"] : []),
    ...(!groups.length ? ["accessories"] : []),
    ...(!rooms.length ? ["space-gallery"] : []),
    ...(!related.length ? ["related-products"] : []),
    ...(!photos.length ? ["gallery"] : []),
  ];
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={styles.preview + " bg-white outline-none"}
    >
      <ProductJsonLd product={product} familyName={family} image={image} />
      <Banner
        price={product.price}
        views={views}
        family={family}
        name={name}
        image={image}
        alt={alt}
        interactive={!!src}
        summary={editorial?.title || product.descriptor || product.summary}
        cutout={views.hero}
      />
      <SectionLinks hidden={hidden} />
      <ProductOverview
        product={{ ...product, name }}
        family={family}
        intro={intro}
        src={image}
        alt={alt}
        interactive={!!src}
        stats={stats}
      />
      <ProductSpecs name={name} specifications={specs} />
      {src && <Studio model={model} />}
      <Features key={model.src} model={model} fallbackSrc={local} />
      {photos.length > 0 && <DetailGallery name={name} photos={photos} />}
      <Accessories name={name} slugs={groups} />
      {rooms.length > 0 && (
        <SpaceGallery name={name} rooms={rooms.slice(0, 8)} />
      )}
      <ProjectDownloads name={name} files={files} />
      <ProductFaqSection
        productName={name}
        eyebrow="FAQs"
        title={name + " questions"}
        description="Check the layout, equipment and ordering details."
        items={faq}
      />
      {related.length > 0 && <RelatedCarousel items={related} />}
      <Contact name={name} />
      <SeoContent
        title={
          huddle
            ? "Choosing a HUDDLE collaboration table for a small meeting room"
            : "Planning for " + name + " " + (editorial?.title || family)
        }
        paragraphs={
          huddle
            ? huddleText
            : [
                name + " — " + product.summary,
                editorial?.answer || planning,
                connections,
                "For a " +
                  name +
                  " quotation, include a marked floor plan and an equipment schedule. Ask the design team to confirm " +
                  check.toLowerCase() +
                  " on the final drawing before installation.",
              ]
        }
      />
    </main>
  );
}
