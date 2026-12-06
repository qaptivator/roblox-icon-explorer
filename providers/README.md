# Providers

Each provider is a source of icons. A provider has metadata (`provider.json`) and one or more **packs** (styles or variants such as `default`, `outline`, or `filled`).

If a pack is not specified, use `defaultPack` from `provider.json`, which is `default`.

```
providers/
  index.json                 Registry of providers
  <provider-id>/
    provider.json            Provider metadata and pack list
    packs/
      default/               Used when no pack is named
        pack.json
        catalog.json         Search index: [{ name, id, hasImg? }]
        mapping.csv          Name-to-asset-id table
        icons/               Preview PNGs named <id>.png
      filled/                Optional extra pack
```

The public explorer UI currently loads only the Laurel provider’s default pack. Extra providers and packs are not shown in the interface.
