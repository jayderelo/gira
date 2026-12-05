import * as React from "react"
import { InboxIcon, SearchIcon, SettingsIcon } from "lucide-react"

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
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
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
import { isViewId, views, type ViewId } from "@/views"

function ViewCommandItems() {
  return views.map((view) => (
    <CommandItem key={view.id} value={view.id} label={view.label}>
      <view.icon />
      {view.label}
    </CommandItem>
  ))
}

export function App() {
  const [currentId, setCurrentId] = React.useState<ViewId>("board")
  const [paletteOpen, setPaletteOpen] = React.useState(false)
  const current = views.find((view) => view.id === currentId) ?? views[0]

  const runCommand = (value: string) => {
    if (isViewId(value)) {
      setCurrentId(value)
    }
  }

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
                {views.map((view) => (
                  <SidebarMenuItem key={view.id}>
                    <SidebarMenuButton
                      isActive={view.id === currentId}
                      onClick={() => setCurrentId(view.id)}
                    >
                      <view.icon />
                      <span>{view.label}</span>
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
          <div className="ml-auto">
            <CommandDialog
              open={paletteOpen}
              onOpenChange={setPaletteOpen}
              trigger={
                <DialogTrigger
                  shortcut="mod+k"
                  render={<Button variant="outline" />}
                >
                  <SearchIcon data-icon="inline-start" />
                  Search
                  <DialogShortcut />
                </DialogTrigger>
              }
            >
              <Command
                onAction={(value) => {
                  runCommand(value)
                  setPaletteOpen(false)
                }}
              >
                <CommandInput placeholder="Search issues and actions..." />
                <CommandEmpty>No results.</CommandEmpty>
                <CommandList>
                  <CommandGroup heading="Go to">
                    <ViewCommandItems />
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
          </div>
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
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="site-url">Site URL</FieldLabel>
                    <Input id="site-url" type="url" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input id="email" type="email" />
                  </Field>
                </FieldGroup>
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
            onAction={runCommand}
          >
            <CommandInput placeholder="Inline command list..." />
            <CommandEmpty>No results.</CommandEmpty>
            <CommandList>
              <CommandGroup heading="Views">
                <ViewCommandItems />
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
