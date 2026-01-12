import { Head } from '@inertiajs/react'
import { SearchInterface } from "@/components/search/search-interface"

export default function SearchPage() {
  return (
    <>
      <Head title="Поиск — MindStream" />
      <SearchInterface />
    </>
  )
}
