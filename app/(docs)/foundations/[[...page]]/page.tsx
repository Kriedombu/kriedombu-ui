import type { Metadata } from "next"

import { DocArea, docParams, docTitle } from "../../../_showcase/doc-area"

type Props = { params: Promise<{ page?: string[] }> }

export const dynamicParams = false
export const generateStaticParams = () => docParams("foundations")

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: docTitle("foundations", (await params).page) }
}

export default async function Page({ params }: Props) {
  return <DocArea area="foundations" page={(await params).page} />
}
