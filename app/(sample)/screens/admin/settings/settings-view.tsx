"use client"

// 화면5 본문 — 구역마다 53(저장 · 실패는 구역 안 알림 · 성공은 토스트 + 새로 받기 C-030), 비밀번호는 처음 접혀 가린 값 한 줄(「수정」을 누르면 칸)
// 알림 스위치는 바로 저장 · 실패하면 되돌림 + 토스트 · 구역과 상관없이 눌림(05 60·70-28). 보기 전용(viewer)은 구역을 고칠 수 없다
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Columns,
  DetailList,
  EditableSection,
  EditableSections,
  EmptyValue,
  Field,
  HiddenValue,
  Panel,
  PasswordField,
  Switch,
  notify,
  useAttemptKey,
} from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { ScreenState, Settings } from "@/lib/screens/types"

import { AutoSubmit } from "../../../_sample/auto-submit"
import { post, toSave } from "../../../_sample/client-api"

const c = screenCopy.settings

export function SettingsView({
  data,
  state,
}: {
  data: Settings
  state: ScreenState | null
}) {
  const router = useRouter()
  const [notify2, setNotify] = useState(data.notify)
  const attempt = useAttemptKey()
  const forced =
    data.outcome?.kind === "reject"
      ? "company"
      : data.outcome
        ? "manager"
        : null
  const save =
    (section: string) =>
    async (values: Record<string, string>, { key }: { key: string }) =>
      toSave(
        await post(
          `/admin/settings/${section}`,
          { values, version: data.version },
          key,
          state
        )
      )
  const toggle = (k: "order" | "ad") => async (v: boolean) => {
    setNotify((n) => ({ ...n, [k]: v }))
    const body = { key: k, value: v }
    const r = await post(
      `/admin/settings/notify`,
      body,
      attempt.keyFor(JSON.stringify(body)),
      state
    )
    attempt.settle(true)
    if (r.ok) notify.success(c.notifySaved)
    else {
      setNotify((n) => ({ ...n, [k]: !v }))
      notify.danger(c.notifyFailed, { description: r.problem.detail })
    }
  }
  const onSaved = () => router.refresh()
  const manager = [
    { label: c.name, value: data.manager.name },
    { label: c.phone, value: data.manager.phone || <EmptyValue /> },
    { label: c.email, value: data.manager.email },
  ]
  const company = [
    { label: c.companyName, value: data.company.name },
    { label: c.bizNo, value: data.company.bizNo },
    { label: c.address, value: data.company.address },
  ]
  const notifyPanel = (
    <Panel title={c.notify} headingLevel={2} data-testid="sec-notify">
      <Switch
        isSelected={notify2.order}
        onChange={toggle("order")}
        isReadOnly={!data.canEdit}
        data-testid="notify-order"
      >
        {c.notifyOrder}
      </Switch>
      <Switch
        isSelected={notify2.ad}
        onChange={toggle("ad")}
        isReadOnly={!data.canEdit}
        data-testid="notify-ad"
      >
        {c.notifyAd}
      </Switch>
    </Panel>
  )
  if (!data.canEdit)
    return (
      <Columns kind="section">
        <Panel title={c.manager} headingLevel={2}>
          <DetailList items={manager} />
        </Panel>
        <Panel title={c.company} headingLevel={2}>
          <DetailList items={company} />
        </Panel>
        <Panel title={c.password} headingLevel={2}>
          <HiddenValue />
        </Panel>
        {notifyPanel}
      </Columns>
    )
  return (
    <EditableSections defaultEditing={forced}>
      {forced && <AutoSubmit selector={`[data-testid="sec-${forced}"] form`} />}
      <Columns kind="section" data-testid="sections">
        <EditableSection
          id="manager"
          data-testid="sec-manager"
          title={c.manager}
          headingLevel={2}
          doneMessage={c.saved(c.manager)}
          onSaved={onSaved}
          view={<DetailList items={manager} />}
          form={({ errors, isPending }) => (
            <>
              <Field
                label={c.name}
                name="name"
                width="medium"
                defaultValue={data.manager.name}
                isRequired
                isPending={isPending}
                errorMessage={errors.name}
              />
              <Field
                label={c.phone}
                name="phone"
                type="tel"
                width="medium"
                defaultValue={data.manager.phone}
                isPending={isPending}
                errorMessage={errors.phone}
              />
            </>
          )}
          onSubmit={save("manager")}
        />
        <EditableSection
          id="company"
          data-testid="sec-company"
          title={c.company}
          headingLevel={2}
          doneMessage={c.saved(c.company)}
          onSaved={onSaved}
          view={<DetailList items={company} />}
          form={({ errors, isPending }) => (
            <>
              <Field
                label={c.companyName}
                name="name"
                width="long"
                defaultValue={data.company.name}
                isPending={isPending}
                errorMessage={errors.name}
              />
              <Field
                label={c.bizNo}
                name="bizNo"
                width="short"
                defaultValue={data.company.bizNo}
                isRequired
                isPending={isPending}
                errorMessage={errors.bizNo}
              />
            </>
          )}
          onSubmit={save("company")}
        />
        <EditableSection
          id="password"
          data-testid="sec-password"
          title={c.password}
          headingLevel={2}
          doneMessage={c.saved(c.password)}
          onSaved={onSaved}
          description={`${c.passwordValue} ${data.password.changed}`}
          view={<HiddenValue />}
          form={({ errors, isPending }) => (
            <>
              <PasswordField
                autoComplete="current-password"
                label={c.current}
                name="current"
                isRequired
                isPending={isPending}
                errorMessage={errors.current}
              />
              <PasswordField
                autoComplete="new-password"
                label={c.next}
                name="next"
                description={c.nextHelp}
                isRequired
                isPending={isPending}
                errorMessage={errors.next}
              />
            </>
          )}
          onSubmit={save("password")}
        />
        {notifyPanel}
        {data.addresses?.map((a) => (
          <EditableSection
            key={a.id}
            id={a.id}
            data-testid={`sec-${a.id}`}
            title={a.label}
            headingLevel={2}
            doneMessage={c.saved(a.label)}
            onSaved={onSaved}
            view={
              <DetailList
                items={[{ label: c.addressField, value: a.address }]}
              />
            }
            form={({ errors, isPending }) => (
              <Field
                label={c.addressField}
                name="address"
                defaultValue={a.address}
                isRequired
                isPending={isPending}
                errorMessage={errors.address}
              />
            )}
            onSubmit={save(a.id)}
          />
        ))}
      </Columns>
    </EditableSections>
  )
}
