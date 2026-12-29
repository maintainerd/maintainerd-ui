/** The patterns: the parts put together the way the maintainerd apps use them. */
import { useState } from "react"
import { AppWindowIcon, BuildingIcon, CheckIcon, GlobeIcon, InboxIcon, KeyRoundIcon, MailIcon, ServerIcon, ShieldCheckIcon, TrashIcon, UserIcon, WebhookIcon } from "lucide-react"

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChoiceCards,
  CopyField,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTrigger,
  EmptyState,
  FactList,
  FlowSteps,
  HealthStrip,
  IconTile,
  ImageField,
  InitialsAvatar,
  LayeredShield,
  PageHead,
  PickCount,
  PickList,
  PickRow,
  SegmentedControl,
  SettingsBlock,
  SettingsSection,
  SettingsSections,
  SidePanel,
  StatusPill,
  StepLine,
  Wizard,
  DialogHead,
} from "@maintainerd/maintainerd-ui"

const ROLES = ["Administrator", "Auditor", "Developer", "Support", "Billing", "Read only", "Release manager"]

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function Patterns() {
  const [picked, setPicked] = useState<string[]>(["Auditor"])
  const [view, setView] = useState<"table" | "list">("table")
  const [type, setType] = useState<"web" | "spa" | "m2m" | null>("web")
  const [panel, setPanel] = useState(false)
  const [section, setSection] = useState<string | null>("images")
  const [image, setImage] = useState("")

  return (
    <>
      <Block title="Page head">
        <PageHead
          icon={AppWindowIcon}
          title="Customer portal"
          badge={<StatusPill label="Active" tone="positive" status="active" />}
          subtitle="Web application used by customers"
          actions={<Button variant="outline">Edit</Button>}
          facts={[
            { label: "Client ID", value: <CopyField value="cp_8f21c0" variant="inline" /> },
            { label: "Type", value: "Web app" },
            { label: "Created", value: "12 Dec 2026" },
          ]}
        />
      </Block>

      <Block title="Pop-up, side panel, choices">
        <div className="flex flex-wrap items-center gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button>Assign roles</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHead icon={ShieldCheckIcon} title="Assign roles" description="Pick what Ana may do." />
              <PickList className="max-h-72">
                {ROLES.map((role) => (
                  <PickRow
                    key={role}
                    title={role}
                    description="A short line about this role"
                    selected={picked.includes(role)}
                    onToggle={() => setPicked(picked.includes(role) ? picked.filter((x) => x !== role) : [...picked, role])}
                  />
                ))}
              </PickList>
              <DialogFooter>
                <PickCount>{picked.length} selected</PickCount>
                <Button variant="outline">Cancel</Button>
                <Button>Assign</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Delete</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHead icon={TrashIcon} tone="danger" title="Delete this API key?" description="Apps that use it stop working at once." />
              <DialogFooter>
                <Button variant="outline">Cancel</Button>
                <Button variant="destructive">Delete</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={() => setPanel(true)}>Open side panel</Button>
          <SidePanel open={panel} onClose={() => setPanel(false)} title="Password changed" description="Ana changed her password" facts={[{ label: "When", value: "Today, 10:21" }, { label: "From", value: "Manila, Philippines" }]} action={<Button variant="outline">Open the entry</Button>} />
          <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: "table", label: "Table" }, { value: "list", label: "List" }]} />
        </div>
        <ChoiceCards
          name="app-type"
          label="Type of application"
          layout="tile"
          value={type}
          onChange={setType}
          className="sm:grid-cols-3"
          choices={[
            { value: "web", label: "Web app", description: "Runs on a server", icon: GlobeIcon },
            { value: "spa", label: "Browser app", description: "Runs in the browser", icon: AppWindowIcon },
            { value: "m2m", label: "Service", description: "No person signs in", icon: ServerIcon },
          ]}
        />
      </Block>

      <Block title="Steps">
        <StepLine steps={[{ title: "Service calls", detail: "with its own token" }, { title: "We check", detail: "issuer and subject" }, { title: "Access", detail: "read:orders" }]} />
        <FlowSteps
          label="Registration"
          steps={[
            { icon: UserIcon, label: "Start", title: "A person opens the sign-up page" },
            { icon: MailIcon, label: "Check", title: "They confirm their email", isMain: true },
            { icon: CheckIcon, label: "Done", title: "The account is ready" },
          ]}
        />
        <Wizard
          title="New application"
          steps={["Type", "About", "Sign-in", "Check", "Done"]}
          current={1}
          heading="What is it called?"
          description="People see this name when they sign in."
          footer={<><Button variant="outline">Back</Button><Button>Continue</Button></>}
        >
          <p className="text-sm">The fields of this step.</p>
        </Wizard>
      </Block>

      <Block title="Small parts">
        <div className="flex flex-wrap items-center gap-4">
          <IconTile icon={KeyRoundIcon} />
          <IconTile icon={KeyRoundIcon} tone="danger" />
          <IconTile icon={KeyRoundIcon} tone="warning" />
          <IconTile icon={KeyRoundIcon} tone="success" />
          <InitialsAvatar name="Ana Reyes" />
          <InitialsAvatar name="Bo Lee" />
          <StatusPill label="Active" tone="positive" status="active" />
          <StatusPill label="Pending" tone="attention" status="pending" />
          <StatusPill label="Blocked" tone="negative" status="blocked" />
          <StatusPill label="Draft" status="draft" />
        </div>
        <HealthStrip items={Array.from({ length: 20 }, (_, i) => ({ id: String(i), isOk: i !== 7 && i !== 13 }))} />
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent><FactList facts={[{ label: "Region", value: "Asia" }, { label: "Owner", value: "Ana Reyes" }, { label: "Endpoint", value: "https://hooks.example.com/orders" }]} /></CardContent>
          </Card>
          <Card><CardContent><EmptyState icon={InboxIcon} title="No webhooks yet" description="Tell another app when something happens." action={<Button><WebhookIcon /> Add webhook</Button>} /></CardContent></Card>
          <SettingsBlock title="Paste into your app" settings={[["ISSUER", "https://id.example.com"], ["CLIENT_ID", "cp_8f21c0"]]} />
          <div className="relative h-52 overflow-hidden rounded-lg"><LayeredShield /></div>
        </div>
        <SettingsSections>
          <SettingsSection id="images" title="Images" description="Logo, sign-in picture" open={section === "images"} onOpenChange={(open) => setSection(open ? "images" : null)}>
            <ImageField id="logo" label="Logo" description="Shown on the top bar" value={image} onChange={setImage} fallback={<BuildingIcon />} onUpload={async (file) => URL.createObjectURL(file)} hint="PNG, JPG or WebP, up to 2 MB" />
          </SettingsSection>
          <SettingsSection id="links" title="Links" description="Support, privacy, terms" open={section === "links"} onOpenChange={(open) => setSection(open ? "links" : null)}>
            Fields
          </SettingsSection>
        </SettingsSections>
      </Block>
    </>
  )
}
