# Design catalog authors

The public Cloud catalog response from `GET /api/catalog/content/{type}` uses
`CatalogDesign` for entries in `patterns`. When the server joins an author, the
entry's optional `user` contains `CatalogAuthor`: the user's ID, optional first and last
names, and optional avatar URL.
The public author schema rejects extra properties, including email and account
metadata.

Authenticated design responses keep using `MesheryPattern`. Its optional
`user` still references the full `User` schema, which requires email when a
user object is present. Generated catalog clients should use `CatalogDesign`
for entries in the catalog page.
