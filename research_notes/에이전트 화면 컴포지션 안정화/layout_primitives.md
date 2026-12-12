# Layout primitives and composition systems in mature design systems

Researched 2026-12-03. Every claim has an inline source. Text marked "(search summary)" came from a search-engine summary of the linked page, not from a direct fetch of that page, so it should be checked before anyone quotes it verbatim.

## 1. Every Layout (Pickering & Bell): what each primitive solves, and how layouts avoid breakpoints

### Takeaway
Every Layout defines a small set of composable CSS primitives (Stack, Box, Center, Cluster, Sidebar, Switcher, Cover, Grid, Frame, Reel, Imposter, Icon, Container). Each one encodes a single layout behaviour as a rule the browser evaluates against the space it actually has. You get responsive behaviour by composing these primitives, not by adding viewport breakpoints. Spacing is set on the parent context, never on the element itself.

### Cited Findings
- The catalogue lists 13 primitives. Their one-line behaviours, paraphrased from the page captions: Stack places items in a vertical column. Box is a plain rectangular container. Center centres a block horizontally. Cluster lays out items of different widths that wrap like words in a paragraph. Sidebar puts a narrow and a wide element side by side, then stacks them. Switcher shows items in a row that switch to a column. Cover centres a large box vertically, with a header and footer. Grid lays out equal-sized boxes in rows and columns. Frame crops media to an aspect ratio. Reel is a horizontal scrolling strip. Imposter overlays one box on others. Icon and Container are also listed. — [Every Layout: Layouts](https://every-layout.dev/layouts/)
- The stated goal of composing them is "to create robust and responsive layouts without the need for `@media` breakpoints." — [Every Layout: Layouts](https://every-layout.dev/layouts/)
- Philosophy ("algorithmic layout"): "we must relinquish control to the algorithms (like text wrapping) browsers use to lay out web pages automatically". "Think of yourself as the browser's mentor, rather than its micro-manager". "Choose properties, values, and units that enable the browser to calculate the most suitable layout on your behalf". "designing for the web is designing *without seeing*". "Fixed widths (and heights!) are anathema to responsive design". The page prefers tolerances such as `max-inline-size` to fixed sizes. — [Every Layout: Axioms](https://every-layout.dev/rudiments/axioms/)
- Stack and spacing ownership: "design systems conceive elements and components in isolation", and "margin is really a property of the relationship between two proximate elements". The fix: "The trick is to style the context, not the individual element(s)", using `.stack > * + * { margin-block-start: 1.5rem; }` (the "owl" selector, so the first child gets no stray margin). The page's example of what goes wrong: a margin on `p` is redundant on the last child and doubles up inside a padded parent. — [Every Layout: The Stack](https://every-layout.dev/layouts/stack/)
- Switcher: shows items in a row and switches to a column when the **container** (not the viewport) is narrower than a threshold. It skips the in-between wrapped states where one item hangs alone ("quantum layout"). The CSS is `flex-grow: 1; flex-basis: calc((var(--threshold) - 100%) * 999);` inside `display:flex; flex-wrap:wrap; gap:1rem`. A negative basis is invalid and resolves to 0, which gives a row of equal items. A huge positive basis makes each item take a full line, which gives a column. — [Every Layout: The Switcher](https://every-layout.dev/layouts/switcher/)
- The Switcher's breakpoint is a component-level `threshold` prop that defaults to the measure value. — [Every Layout: Axioms](https://every-layout.dev/rudiments/axioms/)

### Inferences
- The Switcher is the direct answer to "stat tiles should collapse to one column": the tiles collapse on their container's width, so the same stat row works inside a narrow side pane and in a full-width main area. Viewport breakpoints cannot do that.
- Primitives that own spacing through `gap` or the owl selector make "the child has no outer margin" the default instead of something teams must remember.

### Gaps
- I fetched only the Stack and Switcher pages in detail. The pages for Sidebar (`sideWidth` and `contentMin` threshold), Cluster, Cover, Frame and Reel have the same structure but I did not quote them. Parts of Every Layout are paywalled.

## 2. Braid (SEEK): Box, Stack, Columns, Inline, Tiles, ContentBlock, Bleed. Does it forbid className, style and margins?

### Takeaway
Yes, on both counts and on purpose. Braid's layout guide says components never supply their own surrounding white space; layout components own all spacing. Its development guide says high-level components do not accept `className` or `style`, so that gaps in the system show up instead of being patched over. `Box` is the only escape hatch, and its custom classes are meant only for styles its props cannot express.

### Cited Findings
- Core rule: "The guiding principle for layout in Braid is that components should not provide surrounding white space." "Instead, spacing between elements is owned entirely by layout components." Rationale: "This approach ensures that the system is as composable as possible while keeping white space completely predictable." Layout components "can be infinitely nested within each other". — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout)
- Spacing scale: none, xxsmall, xsmall, small, medium, large, xlarge, xxlarge, xxxlarge. Braid also has a semantic `gutter` value for consistent insets in Card, Alert and Button, which "should only be used for aligning to this concept." — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout)
- The primitives:
  - **Box** has padding props.
  - **Stack** takes `space` and `align` and can hide items per breakpoint through `Hidden`.
  - **Inline** is a wrapping row and takes `collapseBelow`.
  - **Columns / Column** take `collapseBelow`. Column widths are equal by default, can be custom, or can be `"content"`. Columns also take `reverse` and `alignY`.
  - **Spread** pushes children to opposite ends.
  - **Tiles** is an equal-spaced grid whose `columns` prop is responsive.
  - **ContentBlock** "sets a maximum width and horizontally center-aligns the block by default".
  - **PageBlock** adds responsive gutters around a ContentBlock.
  - **Page** pins the footer to the bottom.
  - **Bleed** uses negative margins, "it is important to ensure that size and direction of the bleed is accommodated by the parent layout."
  — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout)
- Responsive props are objects keyed by breakpoint, for example `padding={{ mobile: "small", tablet: "medium" }}`, with `desktop` and `wide` also available. — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout)
- No className or style: "For these high level components, we have opted against supporting style overrides via `className` and `style` props." Why: "This ensures that gaps in the design system are surfaced rather than encouraging consumers to constantly apply workarounds." Box is the exception, with a guardrail: "custom classes on Box only use styles that are not available via its prop interface." — [Braid: Development workflow](https://seek-oss.github.io/braid-design-system/guides/development-workflow)
- Box "provides direct access to the themed atomic styles that Braid uses internally", so "your application will be reusing existing CSS rules rather than generating new ones". Braid is built on vanilla-extract (statically extracted CSS plus CSS variables). "There is no space between components by default"; space is added with Stack. — [Braid: Development workflow](https://seek-oss.github.io/braid-design-system/guides/development-workflow)
- Box `className` accepts the full clsx API. — [Braid: Box](https://seek-oss.github.io/braid-design-system/components/Box) (search summary)
- Braid's v34 migration removed consumer overrides such as `outline="none"` and `boxShadow="outlineFocus"` in favour of built-in focus rings. That is an example of the system taking back control of a style. — [Braid CHANGELOG (unpkg)](https://app.unpkg.com/braid-design-system@31.2.3/files/CHANGELOG.md) (search summary)

### Inferences
- Braid is the clearest precedent for the problem this project has, where agents hand-build cards and chips and override theme colours. Removing `className` and `style` from every component except one primitive turns "I'll just override it" into "the system is missing something", which then gets escalated.
- Braid has no margin props at all. Bleed is the only sanctioned negative-space tool, and it comes with an explicit rule that the parent must make room for it.

### Gaps
- I did not find a SEEK talk or blog post by Mark Dalgleish (or another author) that states the "no outer margin" rationale beyond the docs. The docs quotes above are the primary source.

## 3. Other systems: Primer, Carbon, Polaris, Atlassian, Radix Themes, Spectrum, GOV.UK, Material 3

### Takeaway
Every mature system ships (a) stack, inline and grid primitives whose gaps come from a token scale and (b) at least one page-level frame with named regions. They differ on how tightly they lock things down. Braid and Atlassian restrict styling to tokens or remove it; Radix Themes puts margin props on almost every component; Spectrum and Braid say spacing belongs to parent layouts; Polaris has moved to web components with container-query responsive values.

### Cited Findings
**GitHub Primer**
- PageLayout "defines the header, main, pane, and footer areas of a page." Its slots are Header (banner landmark), Content (`as` defaults to `main`; `width` can be full, medium, large or xlarge), Pane ("sits only beside the content area"), Footer (contentinfo landmark) and Sidebar (full height, next to header, content and footer). — [Primer PageLayout](https://primer.style/product/components/page-layout/)
- PageLayout props: `containerWidth` (default xlarge), `padding`, `rowGap` and `columnGap` (none, condensed, normal). Pane takes `width` (small, medium, large, or `{min,max,default}`), `minWidth` 256, `resizable`, `widthStorageKey`, `sticky` and `position` (start or end). `hidden`, `divider` and `position` accept responsive objects with `narrow`, `regular` and `wide` keys. With `responsiveVariant="fullscreen"` the Sidebar becomes a full-screen overlay below 768px. `dividerWhenNarrow` is deprecated in favour of a responsive `divider`. — [Primer PageLayout](https://primer.style/product/components/page-layout/)
- Primer Stack: "a layout component that creates responsive horizontal and vertical flows". It takes `direction`, `gap` (none, tight, condensed, cozy, normal, spacious), `align`, `justify`, `wrap`, and `padding`, `paddingBlock` and `paddingInline`. All of these accept `ResponsiveValue`. `Stack.Item` takes `grow` and `shrink`. Stack still accepts `className`. — [Primer Stack](https://primer.style/product/components/stack/)

**IBM Carbon**
- The 2x Grid's unit is "the 8-pixel square mini unit"; its scale is 8, 16, 24, 32, 48, 64, 80. Breakpoints are sm 320 (4 columns), md 672 (8), lg 1056 (16), xlg 1312 (16) and max 1584 (16). "Padding is always a fixed multiple of mini units: 16 pixels at all standard breakpoints." "Always place type against the padding." The aspect ratios are 1:1, 2:1, 2:3, 3:2, 4:3 and 16:9, constrained to "whenever possible", because "Doing so will heighten the perception of unity between products." Components are fixed, fluid or hybrid (fixed height, fluid width). — [Carbon 2x Grid overview](https://carbondesignsystem.com/elements/2x-grid/overview/)

**Shopify Polaris**
- The `polaris-react.shopify.com/components/layout-and-structure` URL now returns a 301 to shopify.dev/docs/api/polaris, which describes Polaris as "Shopify's unified UI framework built on web components." — [shopify.dev Polaris](https://shopify.dev/docs/api/polaris). This means the React layout components (Page, Layout, Layout.Section, BlockStack, InlineStack, InlineGrid, Box) are legacy. The live docs point to web components.
- Web-component layout: "Use `s-stack`, `s-grid`, and `s-box` to build custom layouts." `s-stack` and `s-grid` have no gap by default; you set `gap`. An inline `s-stack` wraps. Responsive values are **container queries**: `@container [name] (condition) valueIfTrue, valueIfFalse`, mobile-first, inside `<s-query-container>`. — [Using Polaris web components](https://shopify.dev/docs/api/polaris/using-polaris-web-components)
- App layout templates:
  - One column is the default ("The single-column layout enables merchants to scan content from top-to-bottom").
  - Two columns for visual editors.
  - The settings (annotated) layout has a narrow title and description column next to a wide form column.
  - Resource index and dashboard pages use `inlineSize="large"` and lay out "two or three equal columns with the grid web component".
  - "The aside slot only displays when the page's inlineSize is base."
  — [Shopify app design: Layout](https://shopify.dev/docs/apps/design/layout.md)
- Rules:
  - "The majority of your app's content should live in a container, such as a card."
  - "Avoid placing paragraphs of text directly on the background."
  - "The Shopify admin is built on a 4px spacing grid."
  - "Avoid changing information density within a single page."
  - Cards should have "at most one primary styled action."
  - Give sections their titles through the section's `heading` property.
  - No primary buttons in tables.
  — [Shopify app design: Layout](https://shopify.dev/docs/apps/design/layout.md)
- Nesting: in the web components, nested `s-section`s automatically adjust heading level and styling, and the docs warn against excessive nesting. — [s-section reference](https://shopify.dev/docs/api/app-home-ui-extension/latest/web-components/layout-and-structure/section.md) (search summary). The Polaris React Card is replaced by `<s-section>`. — [Migrate Card from Polaris React](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/card) (search summary)
- Don't nest cards: "Do not nest Cards within another component. This will result in unintended behavior, and will not render correctly" — [Shopify extension Card](https://shopify.dev/docs/api/product-subscription-extensions/components/card) (search summary). Inside one card, use card sections to group and separate content; leave out the section title when a card has a single section — [Polaris Card layout pattern](https://polaris.shopify.com/patterns/card-layout) (search summary). Avoid a card whose only content is a table — [Polaris spatial organization](https://polaris.shopify.com/design/layout/spacial-organization) (search summary).

**Atlassian Design System**
- The primitives are Box (a token-backed container), Inline (horizontal), Stack (vertical), Flex, Grid and Bleed (for layouts the core primitives don't express), Pressable (buttons) and Anchor (links). Rationale: "Primitives are powered by design tokens and make it easier to apply design decisions." "This reduces cognitive overhead, improves productivity and prevents accidents or mistakes." — [@atlaskit/primitives overview (unpkg)](https://unpkg.com/@atlaskit/primitives@14.7.3/constellation/overview/index.mdx)
- xcss:
  - It uses "strongly-typed values generated from design token definitions" to "prevent the misapplication of tokens to the wrong properties". For example, `space.200` is valid for `padding` but "invalid and will error" for `color`.
  - "Selectors cannot be nested or target elements beyond the element on which styles are applied." Unsafe selectors "will throw a type error if applied".
  - Rationale: "encourage better component encapsulation" and "reduce side-effects and make the codebase more resilient to change."
  - **Deprecation:** "We are planning on deprecating XCSS." "We recommend using @atlaskit/css instead."
  — [xcss usage, @atlaskit/primitives 22.7.1](https://app.unpkg.com/@atlaskit/primitives@22.7.1/files/constellation/xcss/usage.mdx)
- xcss support is limited to Box and Pressable. — [Forge UI Kit xcss](https://developer.atlassian.com/platform/forge/ui-kit/components/xcss/) (search summary)

**Radix Themes**
- "Layout components are used to separate layout responsibilities from content and interactivity."
  - Box handles spacing, sizing and responsive `display`.
  - Flex is Box plus flexbox.
  - Grid exposes CSS grid without adding logic of its own.
  - Section "sets consistent vertical spacing between the larger parts of page content".
  - Container has one job: providing a consistent `max-width`.
  — [Radix Themes: Layout](https://www.radix-ui.com/themes/docs/overview/layout)
- Unlike Braid, Radix puts **margin props (`m`, `mx`, `my`, `mt` and so on) on most components**, not only layout ones, for example `<Button m={{ sm: '6', lg: '9' }}>`. "All layout props support responsive object values" (`initial`, `sm`, `md`, `lg`, `xl`). Props take scale steps or any CSS value. — [Radix Themes: Layout](https://www.radix-ui.com/themes/docs/overview/layout)

**Adobe React Spectrum**
- "The Flex and Grid components are containers, which are responsible for the layout of their children." Gaps take Spectrum dimension variables (`size-100` and so on) "to ensure consistency across applications". Grid "extends the CSS syntax to support defining grids using Spectrum-defined dimension values." Responsive object props are mobile-first (`base`, `M`, `L`), and breakpoints can be overridden at the Provider. The page says spacing between components should be left to parent layout components (paraphrased in the fetch). "Slots and semantic elements allow you to let Spectrum define the complex layouts". — [React Spectrum: Layout](https://react-spectrum.adobe.com/react-spectrum/layout.html)

**GOV.UK**
- "For most types of page, we recommend using either a 'two-thirds' or a 'two-thirds and one-third' layout." Use `govuk-grid-column-*` classes, a `govuk-width-container` (default max 1020px) and a `govuk-main-wrapper` on `<main>`, which "adds responsive padding to the top and bottom of the page." — [GOV.UK: Layout](https://design-system.service.gov.uk/styles/layout/)

**Material 3 canonical layouts** (via Android docs; the m3.material.io canonical-layouts URL returned 404)
- There are three canonical layouts: list-detail, supporting pane and feed. Each has 1 or 2 panes that adapt to the window size class: compact under 600dp, medium from 600dp, expanded from 840dp.
- List-detail shows both panes on expanded windows and one pane at a time on narrower ones.
- Supporting pane splits about 70/30 on expanded windows and on compact windows moves the supporting content below the main content or into a bottom sheet.
- Feed goes from one scrolling column to several.
- Compose ships `ListDetailPaneScaffold` and `SupportingPaneScaffold`, which "automatically handle pane logic based on window size classes".
- [Android: Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) (search summary). SAP Fiori for Android adds: don't use list-detail for simple content. — [SAP Fiori Android: Canonical layouts](https://www.sap.com/design-system/fiori-design-android/v26-4/foundations/adaptive-layout/canonical-layouts) (search summary)

### Inferences
- There are two schools of thought. Braid, Atlassian and Spectrum say the parent owns spacing, styling is restricted to tokens, and escape hatches are narrow. Radix Themes and Primer leave margin props or `className` open on components. Given the failure mode in this project (agents override colours and hand-build parts), the restrictive school is the better precedent.
- Region-and-slot page frames (Primer PageLayout, Polaris page + `aside` + `inlineSize`, M3 scaffolds) are how these systems encode "where things go". The app fills named slots; it does not write a grid.
- Polaris and Every Layout both now make responsive decisions from the **container**, not the viewport, which suits panels and cards that get reused in different places.

### Gaps
- I did not fetch Carbon's UI Shell or page-template pages, or Primer's SplitPageLayout and its guidance on when to use it; the PageLayout fetch was truncated. Spectrum 2 (S2) style macros and the `UNSAFE_className` and `UNSAFE_style` policy were not covered by the fetched page. The Polaris React prop details (Layout.Section variants, BlockStack and InlineStack gap tokens, the InlineGrid `columns` responsive object) were not re-fetched because those docs now redirect.

## 4. Which systems separate patterns and templates from components, and how templates are specified

### Takeaway
GOV.UK has the most explicit split (Styles, Components, Patterns). Shopify and Material 3 specify a few named page templates with slots and size rules. Primer and Polaris encode templates as frame components with named regions and responsive props.

### Cited Findings
- GOV.UK: "Patterns are best practice design solutions for specific user-focused tasks and page types." "Patterns often use one or more components and explain how to adapt them to the context." Patterns are grouped as Pages (for example question pages and confirmation pages) and "Help users to…" (for example check answers). "All of the patterns in this section are supported by written guidance and contain coded examples where possible." — [GOV.UK: Patterns](https://design-system.service.gov.uk/patterns/)
- Shopify specifies templates by page width (`inlineSize` base or large), slot (`aside`, which only appears at base width) and column count (1, 2, settings/annotated, or a 2-3 equal-column grid for dashboards). — [Shopify app design: Layout](https://shopify.dev/docs/apps/design/layout.md)
- Primer specifies the frame as slots (Header, Content, Pane, Sidebar, Footer) with landmark roles and per-breakpoint `hidden`, `position` and `divider`. — [Primer PageLayout](https://primer.style/product/components/page-layout/)
- Material 3 specifies templates as pane counts per window size class, with implementation scaffolds. — [Android: Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) (search summary)
- Polaris also documents "patterns", for example the card layout pattern. — [Polaris Card layout pattern](https://polaris.shopify.com/patterns/card-layout) (search summary)

### Inferences
- A template spec that an agent can follow needs at least three things: named regions and slots, what may go in each slot, and how the template collapses at each container width. Primer and Shopify both express this partly as typed props, which a check or linter can verify.

### Gaps
- I did not fetch a GOV.UK pattern page (for example question pages) to show its internal structure (when to use it, how it works, and its examples). I did not cover Carbon's page templates.

## 5. Rules on spacing ownership, nesting (card-in-card, surface levels) and responsive collapse

### Takeaway
Spacing ownership is close to a consensus: the parent controls gaps and children have no outer margin. Braid, Every Layout and Spectrum state it outright, and Atlassian and Polaris imply it through gap-only primitives. Nesting rules are explicit in Shopify (don't nest cards; use sections inside a card; nested sections restyle themselves automatically). Collapse rules are encoded as props: Braid `collapseBelow` and responsive `Tiles columns`, the Every Layout Switcher threshold, Polaris container queries, and Primer narrow/regular/wide.

### Cited Findings
- Spacing ownership: Braid says "components should not provide surrounding white space … spacing between elements is owned entirely by layout components" — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout). Every Layout says "style the context, not the individual element(s)" — [Every Layout: The Stack](https://every-layout.dev/layouts/stack/). Spectrum says spacing between components is left to parent layout components (paraphrased in the fetch) — [React Spectrum: Layout](https://react-spectrum.adobe.com/react-spectrum/layout.html). Polaris `s-stack` and `s-grid` add no space until you set `gap` — [Using Polaris web components](https://shopify.dev/docs/api/polaris/using-polaris-web-components).
- Counter-example: Radix Themes exposes margin props on most components — [Radix Themes: Layout](https://www.radix-ui.com/themes/docs/overview/layout).
- Nesting:
  - "Do not nest Cards within another component" — [Shopify extension Card](https://shopify.dev/docs/api/product-subscription-extensions/components/card) (search summary).
  - Use card sections inside a single card — [Polaris Card layout pattern](https://polaris.shopify.com/patterns/card-layout) (search summary).
  - Nested `s-section`s automatically adjust heading levels and styling, and excessive nesting is discouraged — [s-section reference](https://shopify.dev/docs/api/app-home-ui-extension/latest/web-components/layout-and-structure/section.md) (search summary).
  - Change the border radius of nested elements, and prefer grid or list patterns when dividing surfaces — [Polaris spatial organization](https://polaris.shopify.com/design/layout/spacial-organization) (search summary).
- Content placement: "Avoid placing paragraphs of text directly on the background"; most content should be in a container such as a card — [Shopify app design: Layout](https://shopify.dev/docs/apps/design/layout.md).
- Density: "Avoid changing information density within a single page." — [Shopify app design: Layout](https://shopify.dev/docs/apps/design/layout.md)
- Collapse:
  - Braid has `Columns collapseBelow`, `Inline collapseBelow` and responsive `Tiles columns` — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout).
  - The Switcher has a container threshold and no intermediate states — [Every Layout: The Switcher](https://every-layout.dev/layouts/switcher/).
  - Dashboards use 2-3 equal columns with `s-grid` — [Shopify app design: Layout](https://shopify.dev/docs/apps/design/layout.md).
  - Supporting-pane content moves below the main content, or into a bottom sheet, on compact windows — [Android: Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) (search summary).
- Inset consistency: Braid's semantic `gutter` keeps Card, Alert and Button insets aligned — [Braid: Layout](https://seek-oss.github.io/braid-design-system/foundations/layout). Carbon: "Always place type against the padding"; padding is 16px at every breakpoint — [Carbon 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/).

### Inferences
- For a "stat tile row", the systems point to one primitive with an explicit, typed collapse rule (Braid `Tiles columns={{mobile:1, tablet:2, desktop:4}}` or a Switcher-style threshold). The app should not write grid CSS for it.
- "Don't nest cards" works best as a structural rule (a card refuses to render inside a card, or a nested section changes its look automatically, as `s-section` does) backed by a written rule. Shopify's nested-section restyling is the mechanism-level precedent.

### Gaps
- I found no system that enforces "no card in card" with a runtime or lint error that I could cite. Shopify's extension docs only say it "will not render correctly". I did not research formal surface-level or elevation nesting rules (for example Atlassian elevation tokens or M3 surface containers).

## 6. Measured outcomes (less layout drift, fewer custom CSS lines)

### Takeaway
I found no rigorous, quantified study showing that layout primitives reduce custom CSS or layout drift. The available evidence is qualitative or comes from vendor-authored write-ups.

### Cited Findings
- Segment's Evergreen: their Box-style primitive "really drove adoption … no need to wrap components in divs for spacing." This is qualitative. — [Segment: Driving adoption of a design system](https://segment.com/blog/driving-adoption-of-a-design-system) (search summary)
- Wayfair Homebase: a slide deck reports tracking GitHub CSS commits over time as adoption rose, showing fewer CSS commits. I could not verify the underlying data. — [SlideShare: From sticker sheet to mature design system](https://es.slideshare.net/KarissaWoodwardHobso/from-sticker-sheet-to-mature-design-system-improving-user-experiences-while-scaling-an-org) (search summary)
- GitHub Primer utilities let teams build designs "without writing a ton of new CSS." This is qualitative. — [Design Systems at GitHub](https://medium.com/@broccolini/c8e5378d2542) (search summary)
- Braid's mechanism-level claim: Box reuse means "reusing existing CSS rules rather than generating new ones." This is a design claim, not a measurement. — [Braid: Development workflow](https://seek-oss.github.io/braid-design-system/guides/development-workflow)

### Inferences
- A project that wants evidence will have to measure it itself, for example by counting raw `className` and `style` uses, hex and colour literals, and hand-built card and grid markup in agent-built screens before and after adopting primitives.

### Gaps
- I found no peer-reviewed or audited numbers. Atlassian and Shopify did not publish adoption metrics for their primitives in the sources I found.
