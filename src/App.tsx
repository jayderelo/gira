import * as React from "react"
import {
  InboxIcon,
  KanbanSquareIcon,
  ListIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { isCommandPaletteShortcut } from "@/lib/shortcuts"

const views = [
  { id: "board", label: "Board", icon: KanbanSquareIcon },
  { id: "backlog", label: "Backlog", icon: ListIcon },
  { id: "my-issues", label: "My Issues", icon: UserIcon },
] as const

type ViewId = (typeof views)[number]["id"]

export function App() {
  const [view, setView] = React.useState<ViewId>("board")
  const [paletteOpen, setPaletteOpen] = React.useState(false)
  const current = views.find((v) => v.id === view) ?? views[0]

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isCommandPaletteShortcut(event)) {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <span className="px-2 text-sm font-medium">Gira</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Views</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {views.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={item.id === view}
                      onClick={() => setView(item.id)}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-medium">{current.label}</h1>
          <Button
            variant="outline"
            className="ml-auto"
            onClick={() => setPaletteOpen(true)}
          >
            <SearchIcon data-icon="inline-start" />
            Search
            <kbd className="ml-2 text-muted-foreground">Ctrl K</kbd>
          </Button>
        </header>

        <div className="flex flex-col gap-6 p-6">
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium">Component check</h2>
            <p className="text-xs text-muted-foreground">
              Spike page for checking focus traps and keyboard navigation in
              WebView2.
            </p>
          </section>

          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>
                <SettingsIcon data-icon="inline-start" />
                Open dialog
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Connection</DialogTitle>
                  <DialogDescription>
                    Tab should cycle between these fields and the buttons
                    without leaving the dialog. Escape closes it.
                  </DialogDescription>
                </DialogHeader>
                <Input placeholder="Site URL" aria-label="Site URL" />
                <Input placeholder="Email" aria-label="Email" />
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>
                    Cancel
                  </DialogClose>
                  <DialogClose render={<Button />}>Save</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Popover>
              <PopoverTrigger render={<Button variant="outline" />}>
                <InboxIcon data-icon="inline-start" />
                Open popover
              </PopoverTrigger>
              <PopoverContent>
                <PopoverHeader>
                  <PopoverTitle>Choose a transition</PopoverTitle>
                  <PopoverDescription>
                    Escape or an outside click closes it.
                  </PopoverDescription>
                </PopoverHeader>
                <div className="flex flex-col gap-1">
                  <Button variant="ghost">Start progress</Button>
                  <Button variant="ghost">Send to review</Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <Command
            className="max-w-sm ring-1 ring-foreground/10"
            onAction={(value) => setView(value as ViewId)}
          >
            <CommandInput placeholder="Inline command list..." />
            <CommandList>
              <CommandEmpty>No results.</CommandEmpty>
              <CommandGroup heading="Views">
                {views.map((item) => (
                  <CommandItem key={item.id} value={item.id} label={item.label}>
                    <item.icon />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      </SidebarInset>

      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <Command
          onAction={(value) => {
            if (views.some((v) => v.id === value)) {
              setView(value as ViewId)
            }
            setPaletteOpen(false)
          }}
        >
          <CommandInput placeholder="Search issues and actions..." />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup heading="Go to">
              {views.map((item) => (
                <CommandItem key={item.id} value={item.id} label={item.label}>
                  <item.icon />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Actions">
              <CommandItem value="settings" label="Settings">
                <SettingsIcon />
                Settings
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </SidebarProvider>
  )
}

export default App
