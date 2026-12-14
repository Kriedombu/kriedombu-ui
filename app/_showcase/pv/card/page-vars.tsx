"use client"
import { useEffect, useState } from "react"
import { Banner, DetailList, Panel, Stack } from "kriedombu-ui"

// 위 밴드(Banner strip)가 usePageVar로 제 높이를 <html>의 --kui-top-h에 적는다 — 그 값을 읽어 보인다
function useTopHeight() {
  const [value, setValue] = useState("")
  useEffect(() => {
    const root = document.documentElement
    const read = () => setValue(root.style.getPropertyValue("--kui-top-h"))
    read()
    const watch = new MutationObserver(read)
    watch.observe(root, { attributes: true, attributeFilter: ["style"] })
    return () => watch.disconnect()
  }, [])
  return value
}

export default function Preview() {
  const top = useTopHeight()
  return (
    <Stack gap="card">
      <Banner
        variant="strip"
        aria-label="사이트 안내"
        text="12월 20일 밤 10시부터 30분간 점검합니다."
      />
      <Panel
        title="페이지 변수"
        headingLevel={3}
        description="밴드가 높이를 적으면 셸 높이에서 그만큼 뺍니다."
      >
        <DetailList
          items={[
            { label: "--kui-top-h", value: top || "—" },
            { label: "적은 곳", value: "위 밴드" },
          ]}
        />
      </Panel>
    </Stack>
  )
}
