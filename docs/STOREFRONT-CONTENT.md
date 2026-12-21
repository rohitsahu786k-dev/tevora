# ONESPACE storefront content

## Data sources

The storefront reads public WordPress pages, products, product collections, projects, posts and Yoast metadata. The catalogue and resource library keep local defaults. The shared sector and room explorers use the WordPress product records when available and keep product positions tied to slugs.

## Optional page settings

The server reads the public WordPress page with slug `onespace-storefront` through the REST API. Put a single JSON object in a Gutenberg Code block. Only include public marketing content. Keep credentials, customer records, restricted files and private URLs out of this page. Exclude the configuration page itself from the WordPress search index and navigation.

```json
{
  "/": {
    "title": "Technology, built into the space.",
    "description": "Explore AV furniture for classrooms, meeting rooms and control rooms.",
    "families": ["presentation-stations", "display-stands", "mobile-av-carts"],
    "spaces": ["lecture-theatre", "boardroom", "control-room"]
  },
  "/sectors/higher-education": {
    "title": "Higher Education",
    "seoTitle": "Higher Education AV Furniture",
    "seoDescription": "Compare furniture for lecture theatres, classrooms and teaching laboratories.",
    "keywords": ["university AV furniture", "lecture theatre furniture"],
    "planning": [
      "Check display sightlines from the back row.",
      "Use consistent controls across teaching spaces.",
      "Leave access to the rear of the AV rack."
    ],
    "markers": { "move": [52, 60] }
  }
}
```

The settings cache revalidates after five minutes. An omitted field keeps its template default. Invalid settings for one path leave the other paths available. The server validates the format in `src/lib/cms/storefront-settings.ts`.

| Setting | Scope |
| --- | --- |
| title, description | Home, company, main landing heroes, accessories, room and sector detail heroes |
| eyebrow | Managed landing heroes and room and sector heroes |
| seoTitle, seoDescription, keywords | Routes using createWordPressMetadata |
| spaces | Home, company and sector galleries, in display order |
| families | Home, sector and room galleries, in display order |
| products, markers | Sector and room product explorers. Use existing product slugs and percentage coordinates measured from the top left. Up to six selections are shown. |
| planning | Three notes matching the sector's existing planning priorities |
| resources | /resources only. Supply an array matching resourceSchema in src/lib/validation/content.ts. Use null for file. Access requests use the existing server action. |

Products, projects, collection sections, article bodies and standard pages continue to use their existing WordPress data sources. Site navigation, form fields, some editorial sections, default relationships, branding and fallback assets remain in the repository. The settings layer does not create routes or publish WordPress changes.

## Release checks

- Set NEXT_PUBLIC_SITE_URL to the approved HTTPS storefront origin before the production build. The default supports localhost only.
- WORDPRESS_GRAPHQL_URL defaults to the existing ONESPACE WordPress host. If changing hosts, review Next image domains, model rewrites and the media maps as well.
- Review content approval and robots directives together. Unverified records and explicit noindex flags stay excluded. Check the deployed robots.txt and sitemap.xml after publication.
- Verify email, database and form delivery settings with a controlled test before accepting real submissions. See .env.example for the configuration names.
- Run npm run typecheck, npm test, npm run lint and npm run build. Review the build log for WordPress fallback warnings even when compilation succeeds.
