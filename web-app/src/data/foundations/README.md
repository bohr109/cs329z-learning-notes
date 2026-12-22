# Adding a New Foundation Topic (30 Seconds)

This module is plug-and-play so you can expand cross-course topics anytime (e.g., *LoRA*, *Mixture of Experts*, *FlashAttention*, *Speculative Decoding*, *DPO derivation*).

## Steps
1. **Create a topic file** in `src/data/foundations/topics/<your-topic>.ts` exporting a `FoundationTopic` object (copy `attention.ts` as a template).
2. **Register it** in `src/data/foundations/registry.ts` by importing it and adding it to `FOUNDATION_TOPICS`. It auto-appears in the Foundations Hub, category filter pills, and Global Search.
3. **If creating a brand-new category:** also add the category string to the `FoundationCategory` union in `src/data/foundations/types.ts`.
4. **(Optional) Add a diagram**: Create `src/components/foundations/diagrams/<YourDiagram>.tsx` and add its key to `DIAGRAM_REGISTRY` in `diagramRegistry.tsx`. If omitted, a clean fallback banner renders automatically.
5. Run `npm run build` to verify TypeScript strict checks.
