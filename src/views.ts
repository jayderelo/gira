import { KanbanSquareIcon, ListIcon, UserIcon } from "lucide-react"

export const views = [
  { id: "board", label: "Board", icon: KanbanSquareIcon },
  { id: "backlog", label: "Backlog", icon: ListIcon },
  { id: "my-issues", label: "My Issues", icon: UserIcon },
] as const

export type View = (typeof views)[number]
export type ViewId = View["id"]

export function isViewId(value: string): value is ViewId {
  return views.some((view) => view.id === value)
}
