"use client"
import {
  DetailList,
  Row,
  Stack,
  ThemeMenu,
  ThemeToggle,
  useCopy,
  useTheme,
} from "kriedombu-ui"

export default function Preview() {
  const { mode, theme, setMode } = useTheme()
  const names = useCopy().theme
  return (
    <Stack gap="card">
      <Row gap="item" justify="center">
        <ThemeMenu variant="outline" mode={mode} onModeChange={setMode} />
        <ThemeToggle mode={mode} onModeChange={setMode} />
      </Row>
      <DetailList
        items={[
          { label: "고른 모드", value: names[mode] },
          { label: "그린 모드", value: names[theme] },
        ]}
      />
    </Stack>
  )
}
