"use client"

import { useMemo, useState } from "react"
import { Download, Mail, Search, Shield, User } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Pagination } from "@/components/pagination"
import { StatCard } from "@/components/stat-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ApiUser, UserRole } from "@/lib/api/users"
import { countNewSignups } from "@/lib/api/users"
import { formatDate } from "@/lib/job-format"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { setUserBanned, updateUserRole } from "@/lib/actions/users"

const PAGE_SIZE = 10

const ROLES: UserRole[] = ["seeker", "recruiter", "admin"]

const ROLE_LABELS: Record<UserRole, string> = {
  seeker: "Seeker",
  recruiter: "Recruiter",
  admin: "Admin",
}

type RoleFilter = "all" | UserRole

function normalizeRole(role: ApiUser["role"]): UserRole {
  return ROLES.includes(role as UserRole) ? (role as UserRole) : "seeker"
}

function RoleBadge({ role }: { role: UserRole }) {
  if (role === "admin") {
    return (
      <Badge className="bg-violet-500/15 text-violet-600 dark:text-violet-400">
        <Shield />
        Admin
      </Badge>
    )
  }
  if (role === "recruiter") {
    return (
      <Badge className="bg-blue-500/15 text-blue-600 dark:text-blue-400">
        <User />
        Recruiter
      </Badge>
    )
  }
  return <Badge variant="secondary">Seeker</Badge>
}

function UserStatusBadge({ banned }: { banned: boolean }) {
  if (banned) {
    return (
      <Badge variant="destructive">
        <span className="size-1.5 rounded-full bg-current" />
        Suspended
      </Badge>
    )
  }
  return (
    <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
      <span className="size-1.5 rounded-full bg-current" />
      Active
    </Badge>
  )
}

function UserCell({ user }: { user: ApiUser }) {
  return (
    <div className="flex items-center gap-3">
      {user.image ? (
        <Image
          src={user.image}
          alt=""
          className="size-9 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
          {user.name.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{user.name}</p>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground md:hidden">
          <Mail className="size-3 shrink-0" />
          {user.email}
        </p>
      </div>
    </div>
  )
}

function RoleToggle({
  role,
  onChange,
  disabled = false,
}: {
  role: UserRole
  onChange: (role: UserRole) => void
  disabled?: boolean
}) {
  return (
    <div
      role="tablist"
      aria-label="Change role"
      className="flex items-center rounded-lg border border-border bg-muted p-0.5"
    >
      {ROLES.map((r) => (
        <button
          key={r}
          role="tab"
          type="button"
          aria-selected={role === r}
          disabled={disabled}
          onClick={() => onChange(r)}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
            role === r
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {ROLE_LABELS[r]}
        </button>
      ))}
    </div>
  )
}

function UserActions({
  user,
  onRoleChange,
  onToggleSuspend,
  disabled = false,
}: {
  user: ApiUser
  onRoleChange: (user: ApiUser, role: UserRole) => void
  onToggleSuspend: (user: ApiUser) => void
  disabled?: boolean
}) {
  const banned = Boolean(user.banned)

  return (
    <div className="flex flex-col items-end gap-2">
      <RoleToggle
        role={normalizeRole(user.role)}
        onChange={(role) => onRoleChange(user, role)}
        disabled={disabled}
      />
      <Button
        variant={banned ? "outline" : "destructive"}
        size="xs"
        disabled={disabled}
        onClick={() => onToggleSuspend(user)}
      >
        {banned ? "Activate" : "Suspend"}
      </Button>
    </div>
  )
}

function percent(part: number, total: number) {
  if (total === 0) return "0%"
  return `${Math.round((part / total) * 100)}%`
}

function exportCsv(users: ApiUser[]) {
  const header = ["Name", "Email", "Role", "Join Date", "Status"]
  const rows = users.map((user) => [
    user.name,
    user.email,
    ROLE_LABELS[normalizeRole(user.role)],
    user.createdAt ? formatDate(user.createdAt) : "",
    user.banned ? "Suspended" : "Active",
  ])
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
    .join("\n")

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "users.csv"
  link.click()
  URL.revokeObjectURL(url)
}

export function AdminUsersClient({ users: initialUsers }: { users: ApiUser[] }) {
  const [users, setUsers] = useState<ApiUser[]>(initialUsers)
  const [syncedUsers, setSyncedUsers] = useState<ApiUser[]>(initialUsers)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  const [page, setPage] = useState(1)
  const [pendingId, setPendingId] = useState<string | null>(null)

  if (syncedUsers !== initialUsers) {
    setSyncedUsers(initialUsers)
    setUsers(initialUsers)
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return users.filter((user) => {
      const matchesSearch =
        query === "" ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
      const matchesRole =
        roleFilter === "all" || normalizeRole(user.role) === roleFilter
      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((user) => !user.banned).length
    const recruiters = users.filter(
      (user) => normalizeRole(user.role) === "recruiter"
    ).length
    const suspended = users.filter((user) => user.banned).length
    const newSignups = countNewSignups(users)
    return { total, active, recruiters, suspended, newSignups }
  }, [users])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filtered.length)

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleRoleFilterChange = (value: RoleFilter) => {
    setRoleFilter(value)
    setPage(1)
  }

  const handleRoleChange = async (user: ApiUser, role: UserRole) => {
    if (pendingId === user._id || normalizeRole(user.role) === role) return

    const snapshot = users
    setPendingId(user._id)
    setUsers((prev) =>
      prev.map((item) => (item._id === user._id ? { ...item, role } : item))
    )

    try {
      await updateUserRole(user._id, role)
      toast.add({
        type: "success",
        title: "Role updated",
        description: `${user.name} → ${ROLE_LABELS[role]}`,
      })
    } catch (error) {
      setUsers(snapshot)
      toast.add({
        type: "error",
        title: "Role update failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setPendingId(null)
    }
  }

  const handleToggleSuspend = async (user: ApiUser) => {
    if (pendingId === user._id) return

    const banned = !Boolean(user.banned)
    const snapshot = users
    setPendingId(user._id)
    setUsers((prev) =>
      prev.map((item) => (item._id === user._id ? { ...item, banned } : item))
    )

    try {
      await setUserBanned(user._id, banned)
      toast.add({
        type: "success",
        title: banned ? "Account suspended" : "Account activated",
        description: `${user.name} is now ${banned ? "suspended" : "active"}.`,
      })
    } catch (error) {
      setUsers(snapshot)
      toast.add({
        type: "error",
        title: banned ? "Suspension failed" : "Activation failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Admin", href: "/dashboard/admin" },
          { label: "Users" },
        ]}
        title="User Management"
        description="Review, filter, and manage platform access for all users."
        actions={
          <div className="flex items-center gap-2">
            <Select
              value={roleFilter}
              onValueChange={(value) =>
                handleRoleFilterChange((value ?? "all") as RoleFilter)
              }
            >
              <SelectTrigger className="w-36" aria-label="Filter by role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => exportCsv(filtered)}
              disabled={filtered.length === 0}
            >
              <Download />
              Export List
            </Button>
          </div>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="Search by name or email..."
          aria-label="Search users"
          className="pl-9"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Active Users"
          value={String(stats.active)}
          hint={`${percent(stats.active, stats.total)} of total`}
          className="text-emerald-500"
        />
        <StatCard
          label="Recruiter Growth"
          value={String(stats.recruiters)}
          hint={`${percent(stats.recruiters, stats.total)} of total`}
          className="text-blue-500"
        />
        <StatCard
          label="Suspended Accounts"
          value={String(stats.suspended)}
          hint={`${percent(stats.suspended, stats.total)} of total`}
          className="text-destructive"
        />
        <StatCard
          label="New Signups (24h)"
          value={String(stats.newSignups)}
          hint="Last 24 hours"
          className="text-amber-500"
        />
      </div>

      <Card className="w-full min-w-0">
        <CardContent className="min-w-0 p-0">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              {users.length === 0
                ? "No users found."
                : "No users match your search or filter."}
            </p>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden min-w-0 md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-4 text-xs tracking-wide uppercase">
                        User Name
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Email Address
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Role
                      </TableHead>
                      <TableHead className="hidden text-xs tracking-wide uppercase lg:table-cell">
                        Join Date
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Status
                      </TableHead>
                      <TableHead className="pr-4 text-right text-xs tracking-wide uppercase">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageItems.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell className="py-3 pl-4">
                          <UserCell user={user} />
                        </TableCell>
                        <TableCell className="py-3 text-muted-foreground">
                          {user.email}
                        </TableCell>
                        <TableCell className="py-3">
                          <RoleBadge role={normalizeRole(user.role)} />
                        </TableCell>
                        <TableCell className="hidden py-3 text-muted-foreground lg:table-cell">
                          {user.createdAt ? formatDate(user.createdAt) : "—"}
                        </TableCell>
                        <TableCell className="py-3">
                          <UserStatusBadge banned={Boolean(user.banned)} />
                        </TableCell>
                        <TableCell className="py-3 pr-4">
                          <UserActions
                            user={user}
                            onRoleChange={handleRoleChange}
                            onToggleSuspend={handleToggleSuspend}
                            disabled={pendingId === user._id}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <ul className="divide-y divide-border md:hidden">
                {pageItems.map((user) => (
                  <li key={user._id} className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <UserCell user={user} />
                      <UserStatusBadge banned={Boolean(user.banned)} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Role</p>
                        <div className="mt-1">
                          <RoleBadge role={normalizeRole(user.role)} />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Join Date
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          {user.createdAt
                            ? formatDate(user.createdAt)
                            : "—"}
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-border pt-3">
                      <UserActions
                        user={user}
                        onRoleChange={handleRoleChange}
                        onToggleSuspend={handleToggleSuspend}
                        disabled={pendingId === user._id}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                <p className="text-sm text-muted-foreground">
                  Showing {rangeStart}–{rangeEnd} of {filtered.length} user
                  {filtered.length === 1 ? "" : "s"}
                </p>
                <Pagination
                  page={currentPage}
                  pageCount={pageCount}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}
