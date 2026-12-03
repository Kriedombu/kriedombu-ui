import { Button, Panel, Stack } from "kriedombu-ui"

export default function Page() {
  return (
    <Stack>
      <Panel title="주문">
        <p className="text-muted">깨끗한 쪽</p>
        <Button>저장</Button>
      </Panel>
    </Stack>
  )
}
