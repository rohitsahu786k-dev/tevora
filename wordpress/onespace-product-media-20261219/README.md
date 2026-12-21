# ONESPACE product media

The plugin imports files on activation, keeps the existing featured image when present and exposes attachment references to the storefront via the WordPress product REST response. The Media Library owns the imported files. Deactivating the plugin removes the REST projection and leaves the attachments intact.

The source package excludes large binary copies. To reconstruct the import folder, put the PHP file and manifest together and populate an assets subdirectory with the exact filenames in manifest.json. Use the original GLBs and PNGs from the Kailash 3D folders and the web previews in public. Each file must match its recorded SHA-256 digest. The server skips missing or modified files. The separate attachments.json file records the resulting WordPress IDs and public URLs for the December import.
