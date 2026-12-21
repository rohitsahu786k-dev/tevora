# ONESPACE Catalogue

Upload `onespace-catalogue.zip` through **WordPress Admin → Plugins → Add New Plugin → Upload Plugin**, then activate **ONESPACE Catalogue**. The plugin uses the existing `onespace_product` post type and requires SCF and WPGraphQL.

In WordPress, edit a product and assign terms for Product categories, Materials, Colours, Display sizes or Mounting types. The plugin registers these five taxonomies and leaves the existing family, spaces, sectors, features, finishes, compatibility, mobility, height and accessory fields in place. The frontend hides any filter that has no values across published products.

For products with approved public pricing, use the **Catalogue pricing** group to enter the unit price and its three-letter currency code, then enable **Publish this price**. Publishing prices in one currency enables price filters and sorting. Unapproved prices stay private.

Verify the GraphQL bridge by running this query in WordPress GraphiQL. The projection includes published, public products and only the SCF fields used by the catalogue listing.

```graphql
query CheckCatalogue {
  onespaceCatalogue(page: 1) {
    totalPages
    rows
  }
}
```

The frontend uses the existing 60-second product cache and `onespace-products` revalidation tag. If the GraphQL field is absent, the listing reads published products from the existing WordPress REST endpoint.

For bulk quotation delivery, configure SMTP and set `INTERNAL_NOTIFICATION_EMAIL` and `PROJECT_ENQUIRY_DELIVERY_ENABLED=true` in the Next.js environment.

For quick-view 3D, use the existing product model fields and enable the viewer on the product. If the fields are missing from the WordPress editor, activate the existing `onespace-product-experience-multimodel.zip` plugin first. For a product to offer a Configure action, enable its existing **Configurable** field. New CMS-only products also need the **Verified** data status and a product family recognised by the existing configurator and product-detail routes.
