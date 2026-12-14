"use client"
import {
  CommandResultProvider,
  CommandResultSlot,
  List,
  ListRow,
  Stack,
} from "kriedombu-ui"

export default function Preview() {
  return (
    <CommandResultProvider
      initial={{
        kind: "success",
        title: "보고서 2건을 보관했습니다",
        text: "보관함에서 다시 꺼낼 수 있습니다.",
      }}
    >
      <Stack gap="item">
        <CommandResultSlot />
        <List label="보고서" variant="card">
          <ListRow title="3분기 보고서" meta="12월 10일" />
          <ListRow title="연간 계획" meta="12월 2일" />
        </List>
      </Stack>
    </CommandResultProvider>
  )
}
