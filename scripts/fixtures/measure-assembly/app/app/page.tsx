import { AsidePanel, Button, ErrorState, LinkCard, Panel } from "kriedombu-ui"
import { Thing } from "@/components/thing"

const cn = (...a: unknown[]) => a.filter(Boolean).join(" ")
const card = "rounded-xl shadow-sm p-6"
const label = "eslint-disable 은 글이라 세지 않는다"

export default function Page() {
  return (
    <AsidePanel aria-label={label}>
      <Panel title="패널">
        <p className="text-muted bg-surface/50 bg-accent/10 bg-[var(--accent)] rounded-(--kui-card-r)">
          // eslint-disable 이것도 JSX 글
        </p>
        <span className="rounded-full border px-2 py-0.5">칩</span>
        <Button>저장</Button>
        <ErrorState variant="page" title="없음" />
      </Panel>
      <LinkCard href="/x" title="링크" />
      <Thing />
      <div className={cn("w-full max-w-[var(--kui-page-max)]", false)}>{/*@*/}</div>
    </AsidePanel>
  )
}
