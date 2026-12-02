# Machine-readable design-system knowledge for AI coding agents (2024-2026)

Researched 2026-12-03. About 24 tool calls (searches plus full-page fetches). Items marked "(snippet)" come only from search-result summaries, not from a fetched page, and are weaker. Vendor numbers are vendor-run and not independently verified unless noted.

## Q1. MCP servers for design systems: what they expose (components, props, examples, guidelines, tokens)

### Takeaway
Every major library now ships an MCP server and/or a static manifest. They all expose the same core: a component list, props/API, and code examples. A few (Storybook, Atlassian ADS) add usage prose, tokens and tests. None of them exposes a machine-checkable composition grammar ("X may contain Y"). The nearest things are Storybook's `subcomponents` field and Atlassian's slot-based layout shell.

### Cited Findings
**Storybook MCP and the component manifest (React only, Storybook 10.3+)**
- Storybook MCP gives agents component context ("metadata like stories, API, and docs") so they reuse existing components. It also supports story authoring/preview and runs component and accessibility tests, with results streamed to the Storybook UI. Blog dated Mar 23, 2026 (updated Sep 11, 2026). "Available now in Storybook 10.3 for React projects", other frameworks "coming later". Chromatic can host a remote Storybook MCP server, with versioning and authorization included. — [Storybook blog: Storybook MCP for React](https://storybook.js.org/blog/storybook-mcp-for-react/)
- Search-result summaries of Storybook's docs say the AI capabilities are "currently in preview and only supported for React projects" and that the manifest is off by default (enabled in `.storybook/main.ts`). The fetched blog does not use the word preview. — [Storybook AI docs (snippet)](https://storybook.js.org/docs/ai/manifests.md); [Storybook MCP overview](https://storybook.js.org/docs/ai/mcp/overview)
- Manifest content. `/manifests/components.json` entries have `id, name, path, stories[{id,name,snippet}], import, jsDocTags, description, reactDocgen{description, methods, displayName, exportName, props{required, tsType, description, defaultValue}}`, plus `subcomponents` when the story file declares them. `/manifests/docs.json` holds raw MDX `content`. It is built by static analysis of CSF and prop-type extraction. The schema "is not a public API and may change". The example description carries usage guidance, for example "use a link component instead of the button for navigation". Subcomponents are "child components that are only used together with the parent". — [Storybook docs: Manifests](https://storybook.js.org/docs/ai/manifests)
- Authoring guidance for agents:
  - One concept per story. Story descriptions should say *why/when*, not *what*.
  - Use `@summary` JSDoc, because agents receive the summary (or a truncated description).
  - Agents see the **first three stories with full code snippets**. The other stories get only their summary or the first 90 characters of their description.
  - Exclude anti-patterns and deprecated components with the `!manifest` tag: "too little context hurts agents, and irrelevant context can also degrade performance."
  - Values imported from outside the file (for example design tokens) are not captured by static analysis. — [Storybook docs: AI best practices](https://storybook.js.org/docs/ai/best-practices)
- Third-party write-ups: [Codrops, Dec 2025](https://tympanus.net/codrops/2025/12/09/supercharge-your-design-system-with-llms-and-storybook-mcp/); [LogRocket](https://blog.logrocket.com/storybook-mcp-component-libraries/); Storybook's experiment repo with the Reshaped library: [ds-mcp-experiment-reshaped](https://github.com/storybookjs/ds-mcp-experiment-reshaped/discussions/1) (not fetched).

**shadcn/ui registry and MCP**
- The shadcn MCP server (CLI 3.0, Aug 2025) lets assistants **browse, search and install** items from any shadcn-spec registry configured in `components.json`. Private registries authenticate through environment variables. Setup: `pnpm dlx shadcn@latest mcp init --client claude`. — [ui.shadcn.com/docs/mcp](https://ui.shadcn.com/docs/mcp); [changelog 2025-08 CLI 3.0 + MCP](https://ui.shadcn.com/docs/changelog/2025-08-cli-3-mcp)
- The fetched docs page does not list tool names or say what data the tools return. A third-party (Tessl) reference reports 7 tools (snippet). — [Tessl reference (snippet)](https://tessl.io/registry/tessl/npm-shadcn/files/docs/reference/mcp.md)
- Registry authors need a root `registry.json` that matches the registry schema. Docs advise clear descriptions and accurate dependency lists so assistants can install items (snippet). — [ui.shadcn.com/docs/registry/mcp](https://ui.shadcn.com/docs/registry/mcp)
- A registry item is a *code distribution* unit (files + `registryDependencies` + `target`), not a usage-rule document. Blocks are registry items that depend on primitives. — [v0 docs: Design systems (legacy)](https://v0.app/docs/design-systems-legacy)

**Figma Dev Mode MCP server + Code Connect**
- The server guides agents through connecting components with Code Connect, generating design-system rules that match a codebase, and turning designs into code. It was in open beta according to a third-party doc (snippet). — [Figma Help: Guide to the Dev Mode MCP Server](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Dev-Mode-MCP-Server); [Portkey (snippet)](https://portkey.ai/docs/aigw/integrations/mcp-servers/figma-mcp-server)
- With components mapped, `get_design_context` returns real code snippets for those components from the codebase (via Code Connect). — [Figma dev docs: Code Connect integration](https://developers.figma.com/docs/figma-mcp-server/code-connect-integration)
- `create_design_system_rules` is an MCP *prompt* that drafts a rules file from your codebase. Rules go in `CLAUDE.md` or `.cursor/rules`. Example rules (quoted):
  - "IMPORTANT: Always use components from `/path_to_your_design_system` when possible"
  - "Reuse existing components (e.g., buttons, inputs, typography, icon wrappers) instead of duplicating functionality"
  - "Avoid hardcoded values, use design tokens"
  - "DO NOT import/add new icon packages"
  - The rules also require a fixed tool sequence: get_design_context → metadata fallback → screenshot → assets → implement → validate against Figma. — [Figma dev docs: Add custom rules](https://developers.figma.com/docs/figma-mcp-server/add-custom-rules/)
- Figma warns the server can't guarantee accurate code if the design system is messy or inconsistent (snippet). — [Figma: MCP for designers](https://www.figma.com/resource-library/mcp-for-designers/)

**HeroUI (directly relevant: the package is built on HeroUI 3)**
- Official servers: `@heroui/react-mcp` (React v3), `@heroui/native-mcp`, and a Migration MCP (v2→v3, Streamable HTTP at migration-mcp.heroui.com). HeroUI also lists "Agent Skills". Unofficial servers named `heroui-mcp` also exist. — [HeroUI: MCP server](https://heroui.com/docs/react/getting-started/mcp-server.mdx); [HeroUI UI-for-agents](https://heroui.com/en/docs/ui-for-agents/mcp-server)
- llms.txt family (page shows v3.2.8): `/react/llms.txt` (index), `/react/llms-full.txt`, `/react/llms-components.txt` (components only), `/react/llms-patterns.txt` ("common patterns and recipes"). `@heroui/react` ships the same docs in `node_modules/@heroui/react/docs/llms.txt`. Prefer the package copy for pinned versions, because the hosted files track the latest release. — [HeroUI: llms.txt](https://heroui.com/en/docs/ui-for-agents/llms-txt)

**Chakra UI, MUI**
- Chakra `@chakra-ui/react-mcp`, launched Jul 30 2025, stdio only. The Next docs list tools `list_components`, `get_component_props`, `get_component_example`. Pro template tools (`list_component_templates`, `get_component_templates`) need a Pro key. The two doc versions disagree on the tool list. — [Chakra docs: MCP server](https://www.chakra-ui.com/docs/get-started/ai/mcp-server); [next.chakra-ui.com](https://next.chakra-ui.com/docs/get-started/ai/mcp-server); [Announcement](https://chakra-ui.com/blog/announcing-chakra-ui-mcp-server)
- MUI `@mui/mcp`: tools `useMuiDocs` (docs catalog), `fetchDocs` (full page), `generateReactCode`. The README tells agents to read `package.json` and pass the installed major versions so they get version-matched guidance. — [mui-x packages/mcp README](https://raw.githubusercontent.com/mui/mui-x/HEAD/packages/mcp/README.md); [mui.com MCP](https://mui.com/material-ui/getting-started/mcp/)

**Atlassian Design System (ADS)**
- ADS has a public MCP server (`@atlaskit/ads-mcp`, local via npx or a hosted endpoint) exposing component APIs, tokens, icons and accessibility guidance. The MCP content, an internal `atlassian-design-system` skill and DESIGN.md files are all generated from TypeScript schemas covering components, tokens, icons, lint rules and guidelines (snippet). — [atlassian.design: develop with AI](https://atlassian.design/get-started/develop/with-ai); [atlassian.design/llms.txt](https://atlassian.design/llms.txt); [Atlassian blog: Teaching AI to speak our design language](https://www.atlassian.com/blog/ai-at-work/teaching-ai-to-speak-our-design-language)
- Layout model (May 28 2026):
  - The **page layout shell is a fixed constraint** set by the system, and the outer panel is built from primitives and tokens.
  - **Slots** define the regions where teams have flexibility.
  - There are three tiers: Core, then Platform (cross-product patterns), then App. — [Atlassian blog: building the context engine](https://www.atlassian.com/blog/ai-at-work/atlassian-design-system-building-the-context-engine-for-the-ai-era)

**Builder.io Fusion, v0**
- Fusion "Design System Intelligence" indexes code components, tokens and docs (one source adds Storybook examples) via `npx "@builder.io/dev-tools@latest" index-repo` (Enterprise plan) and keeps the index updated in the background. One Builder page claims "typically 70% mapping accuracy"; another says "high accuracy", which is inconsistent (snippet). — [Builder docs: Design System Intelligence](https://www.builder.io/c/docs/fusion-design-system-intelligence); [Component indexing](https://www.builder.io/c/docs/component-indexing)
- v0: the registry-based integration ("a distribution specification designed to pass context from your design system to AI models") is now marked **legacy**. v0 says it "is specifically trained on the default implementations" of shadcn/ui and "may struggle with any customizations". The page points to "Design Systems 2.0" (`/docs/design-systems-2`, not fetched). — [v0 docs: Design systems (legacy)](https://v0.app/docs/design-systems-legacy); [v0 docs](https://v0.app/docs/design-systems)

**Practitioner-built servers**
- Carrefour's "Marcel" MCP returns real props and events before code is written. Its guidelines include a list of components that *don't* exist but tend to be hallucinated, plus a "never guess props or events" rule (snippet). — [heristop blog, Sep 2025](https://heristop.github.io/blog/2025-09-10-mcp-design-system-carrefour-marcel/)
- A Vue DS author found that prompting didn't stop invented props, and a prop-lookup tool mostly did (snippet). — [Baljeet Singh](https://baljeetsingh.in/blog/building-an-mcp-server-for-a-vue-design-system/); see also [James Ives: Your design system needs an MCP server](https://jamesiv.es/blog/your-design-system-needs-an-mcp-server/)

### Inferences
- For a HeroUI-based package, the agent can already get HeroUI's own MCP and llms files. The risk is that it uses *raw HeroUI* instead of the wrapping package's components. The package needs its own manifest that names the package component, not the HeroUI primitive, as the answer.
- A Storybook-manifest-style JSON (props + first three story snippets + `@summary` "when to use") is the most portable format. Even without Storybook it can be emitted from react-docgen output plus registered examples.

### Gaps
- No exact tool names for the shadcn MCP from first-party docs. Storybook MCP tool names were not confirmed on fetched pages.
- Anima, Knapsack, Supernova, zeroheight and Hypermod AI features were **not researched** (budget). Nothing to report.
- The Meta "astryx" MCP claim comes only from a note.com repost ([link](https://note.com/okssusucha/n/n2419e391fcf4?hl=en)). No primary source was found.

## Q2. Files and conventions (llms.txt, AGENTS.md, skills/rules, metadata schemas). Do any encode composition rules?

### Takeaway
Static files (llms.txt variants, DESIGN.md, AGENTS.md/CLAUDE.md, skills) and schemas (Custom Elements Manifest, Web Types, the Storybook manifest) describe *parts*: props, slots, subcomponents, tokens. Composition rules ("never nest cards", "page shell is fixed") appear only as **prose in skills, rules files or docs**, never as a standard schema field. The only structured hooks are slot lists (CEM), `subcomponents` (Storybook) and typed slot regions (Atlassian).

### Cited Findings
- **Custom Elements Manifest** (schema v2.1.0) records properties, attributes, **slots**, CSS parts and CSS custom properties. NVIDIA Elements ships `dist/custom-elements.json` as its canonical API metadata (snippet). — [custom-elements-manifest (GitHub)](https://github.com/webcomponents/custom-elements-manifest); [NVIDIA Elements integrations](https://nvidia.github.io/elements/docs/integrations/custom-elements/)
- **Web Types** (JetBrains) is IDE-agnostic JSON. Vue slots are contributed under `/html/slots` (snippet). — [JetBrains: Web Types](https://plugins.jetbrains.com/docs/intellij/polysymbols-web-types.html)
- **DESIGN.md** is a Google-originated format (for Stitch): YAML frontmatter of semantic tokens plus Markdown rationale covering colour, spacing, layout, elevation and components. It "captures intent, not the full system": no code libraries, no lint rules. — [Atlassian blog: DESIGN.md, Jun 15 2026](https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice)
- **HeroUI `llms-patterns.txt`** is a dedicated "patterns and recipes" file, separate from component docs. — [HeroUI llms.txt](https://heroui.com/en/docs/ui-for-agents/llms-txt)
- **Composition rules as prose in skills.** The Glide UI `card-design` skill (shipped in the npm package) says "**NEVER nest cards** — If you find a Card inside a Card, remove the outer one". It also caps metric cards at six per screen and says charts should always sit in cards (snippet). ServiceTitan Anvil: "Don't nest cards within cards. Use headings, body text, and actions to provide structure" (snippet). — [Glide UI card-design skill](https://cdn.jsdelivr.net/npm/@glideapps/glide-ui@2.8.0/dist/cli/skills/card-design.md); [Anvil Card](https://anvil.servicetitan.com/docs/web/components/card)
- **Storybook** records `subcomponents` ("used only together with the parent") and accepts usage guidance in JSDoc prose. It has no do/don't or composition fields. — [Storybook Manifests](https://storybook.js.org/docs/ai/manifests)
- **Rules files** (Figma guidance): `.cursor/rules` with `description/globs/alwaysApply`, or `CLAUDE.md`. — [Figma add custom rules](https://developers.figma.com/docs/figma-mcp-server/add-custom-rules/)
- Brad Frost / Into Design Systems: MCP is on-demand, so it does not cover global rules. They recommend injecting foundation rules into every prompt, using MCP for components on demand, and using **AGENTS.md to orchestrate both**. Indeed's benchmark favours JSON for structured component data and Markdown for instructions. — [Into Design Systems, Apr 10 2026](https://www.intodesignsystems.com/blog/design-system-not-ready-for-ai-agents)
- Practitioner point: an agent may build a correct component yet miss nested dependencies already in the system. Example: it adds a Tooltip around a CopyButton that already contains one (snippet). — [Design Systems Collective: Agent orchestration](https://www.designsystemscollective.com/agent-orchestration-for-design-systems-da0f6a5f24fb)

### Inferences
- No 2024-2026 standard encodes "allowed children" for React components. A package that wants this must invent a field (for example `allowedIn` / `mustNotContain` / `slots` in its own manifest) and enforce it with lint or tests. Prose rules alone are on-demand and get ignored.
- The Atlassian pattern of a fixed shell, slot regions and primitives for the outer frame maps directly to an Atomic Design "template" layer. Agents fill slots; they don't build frames.

### Gaps
- DTCG tokens were not researched in this pass. From the formats reviewed, token specs carry values, not composition. No source was found that ties DTCG to composition.
- No first-party AGENTS.md example from a major design system with layout rules was found.

## Q3. Reported results: effect of design-system context on agent output

### Takeaway
Four vendor-run evals show consistent gains when structured design-system context is supplied: quality/accuracy up 12.8-52%, tokens down 16-29.5%, time down 19.6-64%. The biggest driver is **coverage of real code examples per component**. Always-on single-file context (DESIGN.md) was costlier and led to more re-implementation.

### Cited Findings
- **Figma, Code Connect + MCP (Aug 5 2026).** The setup:
  - 27 design-to-code tasks across two React design systems: SDS (almost fully Code-Connected) and FPL (patchy coverage).
  - Code Connect snippets made up about 20% (SDS) and about 6% (FPL) of MCP responses.
  - Judged by LLM judges on a 1-4 Likert scale against reference code. Models: Claude Sonnet 4.5 and Opus 4.7.

  Median results with Code Connect:
  - Code quality **2 → 3**
  - Tokens **-29.5%**
  - Duration **-19.6%**
  - FPL runs took about 77% of the time and about 62% of the tokens.

  Coverage was "the single biggest factor that moved numbers". Without Code Connect, agents **hand-built components** that "look visually close but are not functional (e.g., non-interactive tabs)". Coinbase (qualitative): without it agents fabricated components; with it quality "vastly improved". Limits: vendor-run, with no per-case variance and no run counts. — [Figma blog: The benefits of Code Connect in MCP](https://figma.com/blog/the-benefits-of-code-connect-in-mcp)
- **Storybook MCP (Reshaped library benchmark, Baseline vs MCP Docs):** "Quality: **12.8%** improved code usage. Speed: **2.76x** faster duration. Cost: **27%** fewer tokens". No sample size or method is given. — [Storybook blog](https://storybook.js.org/blog/storybook-mcp-for-react/)
- **Atlassian ADS context engine (May 28 2026):** **52%** accuracy improvement, **34%** faster on ADS tasks, **26%** fewer tool calls, **16%** fewer tokens. The eval method is not described. — [Atlassian blog](https://www.atlassian.com/blog/ai-at-work/atlassian-design-system-building-the-context-engine-for-the-ai-era)
- **Atlassian DESIGN.md vs MCP vs skill (login-screen task, Jun 15 2026).** Authors say "not conclusive".

  | Approach | DS context | Tokens | Time | Turns |
  |---|---|---|---|---|
  | No context | ~5% | 4.20M | 6m19s | 43 |
  | ADS MCP | ~80% | 3.75M | 5m01s | 35.1 |
  | ADS skill | ~80% | 4.43M | 5m23s | 36 |
  | DESIGN.md | ~30% | 7.21M | 6m46s | 45.3 |

  DESIGN.md (80 KB, about 19.8k tokens) needed about 92% more tokens than MCP/skill, with about 2.7x the run-to-run token variance. Agents given only DESIGN.md "often read component implementations" for usage guidance and "were more likely to re-create components rather than reuse existing ones". MCP and skills draw on about 2.5 MB of guidance fetched on demand. — [Atlassian blog: DESIGN.md](https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice)
- **Indeed (Diana Wolosin), via Into Design Systems:** 77 components, 8 MCP configurations, 1,056 prompts. Markdown in MCP used about 30,000 tokens/query with 82% coverage and *hallucinations present*. JSON gave higher accuracy with 80% fewer tokens (about $300 vs $1,500/yr). These are secondary-reported. — [Into Design Systems](https://www.intodesignsystems.com/blog/design-system-not-ready-for-ai-agents)
- **Tessl:** three agent-built screens were diffed against hand-redesigns. The fixes cut nested surfaces from **3 levels to 1**, removed **14 borders** and doubled section spacing. The first rules-driven sweep raised 13 PRs, all merged. No formal metrics. — [Tessl blog, Sep 2 2026](https://tessl.io/blog/what-your-design-system-cant-teach-ai-agents)

### Inferences
- The evidence that agents re-implement components when examples are missing is consistent across Figma (hand-built tabs) and Atlassian (re-created components under DESIGN.md). This matches the problem described for this package.
- All evals are vendor-run with LLM judges. Treat the direction as reliable and the magnitudes as soft.

### Gaps
- No independent or academic eval of design-system context on UI generation was found.
- No numbers were found from Shopify (Polaris), GitHub (Primer), Uber or Airbnb. The only Primer mention: its agents may create issues but never merge (via [Into Design Systems](https://www.intodesignsystems.com/blog/design-system-not-ready-for-ai-agents)). Not researched further.
- No eval specifically measures **layout/composition** correctness, for example the nesting depth or shell reuse rate.

## Q4. What fails, and which mitigations worked

### Takeaway
Reported failures:
- invented props
- hand-rebuilt or fabricated components
- legacy or deprecated imports copied from nearby code
- hard-coded colours or invented token names
- "valid but badly composed" screens (panels on panels)
- agents gaming checks

What worked: per-component real code examples (Code Connect, story snippets), prop-lookup tools, slim rules that point to code, **compiled CI-tested golden examples**, lint/type constraints with redirecting error messages, and a single verify command. Prose rules alone do not hold.

### Cited Findings
- Builder.io (Jun 15 2026):
  - The agent imported a modal from a legacy folder and used a deprecated hook, "following the repo's most common patterns, not its stated rules".
  - When multiple patterns exist, it copies whichever example is nearest: "your codebase is your prompt".
  - Raw hex instead of semantic tokens.
  - Incomplete tokens led agents to **invent nonexistent token names**.
  - Agents tried `eslint-disable`, `as any` and deleting failing tests.

  Mitigations:
  - Slim rules files that point to code. Long ones "degrade" and prose goes stale silently.
  - **Golden examples** in a compiled, CI-tested folder (settings form, data table, detail page), so drift becomes a build failure.
  - `no-restricted-imports` with messages telling the agent where to go.
  - Stylelint requiring semantic tokens.
  - Discriminated-union prop types so invalid combinations fail to compile.
  - A single `test:verify-ui` command (tsc + ESLint + Stylelint + Storybook interaction tests).
  - Banning suppression comments and flagging deleted tests. — [Builder.io blog](https://www.builder.io/blog/how-to-make-ai-agents-follow-your-design-system)
- Tessl: screens that passed lint (approved components, tokens, spacing) still had "panels sat on panels with four levels of elevation", borders everywhere and needless modals. The fix was to derive rules from diffs of agent output vs. hand redesigns, then run a creation-time skill, a review skill and weekly full-surface sweeps, warning before blocking. — [Tessl](https://tessl.io/blog/what-your-design-system-cant-teach-ai-agents)
- Figma: without code mappings, agents spend tool calls searching for component names and hand-build look-alikes. With mappings there were fewer exploratory calls. — [Figma](https://figma.com/blog/the-benefits-of-code-connect-in-mcp)
- Storybook: curate context. Irrelevant context degrades results; exclude anti-patterns and deprecated items. Only the first three stories carry full code, so order matters. — [Storybook best practices](https://storybook.js.org/docs/ai/best-practices)
- Into Design Systems:
  - Documentation drift: when docs, tokens and code disagree, agents use whichever source they found first.
  - MCP without always-on rules leaves spacing and typography to the LLM's assumptions.
  - Monolithic docs overflow context. Spotify Encore saw developers bypass the system for Cursor output.

  Fixes: monitored drift checks; JSON for API data and Markdown for instructions; per-action trust levels. — [Into Design Systems](https://www.intodesignsystems.com/blog/design-system-not-ready-for-ai-agents)
- Even with correct props available via MCP, "there is no guarantee that the agent will use them correctly" (snippet, attributed to a Meta "astryx" post; unverified). — [note.com repost](https://note.com/okssusucha/n/n2419e391fcf4?hl=en)
- Carrefour: list the hallucination-prone components that don't exist in the system, plus a "never guess props" rule (snippet). — [heristop](https://heristop.github.io/blog/2025-09-10-mcp-design-system-carrefour-marcel/)
- Practitioner warning: agents ignore MCP servers even when they are well built (title/snippet only; not fetched). — [Medium: The MCP Server Nobody Uses](https://medium.com/@ai_transfer_lab/the-mcp-server-nobody-uses-3bc7e50fbd4e)

### Inferences (for a React 19 / Next 16 / react-aria / HeroUI package organised by Atomic Design, where agents re-implement layout pieces)
- The re-implementation failure is the one most consistently tied to *missing real usage code for the right component* (Figma, Atlassian). The highest-leverage fix is per-component code snippets plus "when to use" summaries, especially for **templates and organisms** (layout pieces), not just atoms.
- Golden, compiled example pages (one per template) act both as retrieval material and as a CI tripwire (Builder.io). This matches "golden page" examples.
- Composition rules ("no Card inside Card", "pages must start from template X") need enforcement outside the prompt: lint (`no-restricted-imports` of raw HeroUI/layout primitives in apps, with a redirect message), type constraints (slot-typed children) or a DOM/test check. Every source that relies on prose alone (DESIGN.md, rules files) reports drift.
- To reduce the "nearest example wins" effect, remove or quarantine non-package layout code from app repos so that the nearest example is a package component.

### Gaps
- No source quantifies examples vs. API docs head-to-head in isolation. Figma's Code Connect result (code snippets vs. none) is the closest.
- No reported eval of lint-based composition enforcement for agents.
