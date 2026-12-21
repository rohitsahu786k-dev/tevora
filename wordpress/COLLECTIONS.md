# ONESPACE Collections

The collection editor uses the existing Secure Custom Fields (SCF) installation. The live backend has the `onespace_collection` post type and the `group_onespace_collection_sections` field group.

Under **Product Collections → Add New**, create a record for an existing collection. Give it the same slug as its storefront URL, such as `technical-workstations` for `/products/technical-workstations`. Use one published record per collection.

- **Products** controls visibility, headings, description, search, and the products shown. Enter existing product slugs from that family, one per line, in display order.
- **Filters** controls visibility and the order and labels of the Series, Supported Space, and Supported Sector filters. Enter one field per line, such as `space | Room type`. Options come from the displayed products.
- **FAQs** controls visibility, section copy, and ordered question-and-answer rows.
- **Accessories** controls visibility, section copy, and ordered accessory groups. Enter the slugs from the accessory page URLs.
- **Explore the range** controls visibility, heading, ordered collection cards, and the card limit. The storefront skips the current collection.
- **Final CTA** controls visibility, section copy, and both button labels and destinations. Use a storefront path such as `/contact` or an absolute HTTPS URL.

Leave fields blank to use storefront defaults. Use the visibility toggle to hide a section.

Place `collection-graphql.php` in the active theme directory and load it once from the theme's `functions.php`:

```php
require_once __DIR__ . '/collection-graphql.php';
```

Verify the field on the WordPress GraphQL endpoint with `{ onespaceCollectionSettings(slug: "technical-workstations") }`. The resolver returns settings only for published collections without password protection.
