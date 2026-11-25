"use client"

// 머리글 검색 — 넓은 폭은 머리글 안의 넓은 칸, 좁은 폭은 돋보기 단추 → 위에서 내려오는 서랍 (backlog 11 · B3)
// 근거: 잎 1SI · 1WDI(아이콘 → 서랍) · 1DR(넓은 칸) · 4LIB(머리글 검색 변형 4). 둘 다 같은 GET 폼(SearchForm)
// 서랍은 보내면 닫는다 — 머리글은 레이아웃에 있어 결과 화면으로 옮겨도 다시 그려지지 않는다(메뉴 서랍과 같은 이유)
import { Button, Drawer, useOverlayState } from "@heroui/react"
import { SearchIcon } from "lucide-react"

import { SearchForm } from "@/components/kit/search-form"
import type { SlotClassNames } from "@/components/kit/slots"
import { cn } from "@/lib/utils"

type SearchProps = {
  /** 결과 화면 주소 */
  action: string
  /** 검색 영역 · 서랍 제목 */
  label?: string
  placeholder?: string
}

/** 돋보기 단추 → 위 서랍 검색 */
export function SearchDrawer({
  action,
  label = "사이트 검색",
  placeholder,
  defaultOpen = false,
  className,
  classNames,
}: SearchProps & {
  /** 처음부터 연 채로 — 견본 · 상태 경로(접근성 게이트가 연 서랍을 재게)용 */
  defaultOpen?: boolean
  className?: string
  classNames?: SlotClassNames<"trigger" | "dialog" | "form">
}) {
  const state = useOverlayState({ defaultOpen })
  return (
    <div className={className}>
      <Drawer state={state}>
        <Button
          variant="ghost"
          isIconOnly
          aria-label="검색 열기"
          data-slot="header-search-trigger"
          className={classNames?.trigger}
        >
          <SearchIcon aria-hidden className="size-5" />
        </Button>
        <Drawer.Backdrop>
          <Drawer.Content placement="top">
            <Drawer.Dialog aria-label={label} className={classNames?.dialog}>
              <Drawer.CloseTrigger aria-label="검색 닫기" />
              <Drawer.Header>
                <Drawer.Heading>{label}</Drawer.Heading>
              </Drawer.Header>
              <Drawer.Body className="pb-1">
                <SearchForm
                  action={action}
                  label={label}
                  placeholder={placeholder}
                  autoFocus
                  onSubmit={() => state.close()}
                  className={classNames?.form}
                />
              </Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    </div>
  )
}

/** 머리글 검색 — fieldFrom 폭부터 넓은 칸, 그 아래는 SearchDrawer */
export function HeaderSearch({
  action,
  label = "사이트 검색",
  placeholder,
  fieldFrom = "lg",
  className,
  classNames,
}: SearchProps & {
  fieldFrom?: "md" | "lg"
  className?: string
  classNames?: SlotClassNames<"field" | "drawer">
}) {
  return (
    <div className={cn("flex items-center", className)}>
      <SearchForm
        action={action}
        label={label}
        placeholder={placeholder}
        hideSubmit
        className={cn(
          "hidden w-64",
          fieldFrom === "md" ? "md:flex" : "lg:flex",
          classNames?.field
        )}
      />
      <SearchDrawer
        action={action}
        label={label}
        placeholder={placeholder}
        className={cn(
          fieldFrom === "md" ? "md:hidden" : "lg:hidden",
          classNames?.drawer
        )}
      />
    </div>
  )
}
