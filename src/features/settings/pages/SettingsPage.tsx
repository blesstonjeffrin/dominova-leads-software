import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import { PROTECTED_SECTIONS } from '../../../lib/constants'
import type {
  ApplicationSetting,
  AuditLog,
  Profile,
  ProtectedAccessPermission,
  ServiceCatalogItem,
} from '../../../lib/types'
import { formatDateTime } from '../../../lib/utils'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Tabs } from '../../../components/ui/Tabs'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import { MultiSelect } from '../../../components/ui/MultiSelect'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

async function hashPinClient(pin: string, profileId: string): Promise<string> {
  const data = new TextEncoder().encode(`${profileId}:${pin}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function SettingsPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState('general')

  const { data: settings = [] } = useQuery({
    queryKey: ['app-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('application_settings').select('*')
      return (data || []) as ApplicationSetting[]
    },
  })

  const { data: services = [] } = useQuery({
    queryKey: ['service-catalog-all'],
    queryFn: async () => {
      const { data } = await supabase
        .from('service_catalog')
        .select('*')
        .order('sort_order', { ascending: true })
      return (data || []) as ServiceCatalogItem[]
    },
  })

  const { data: officials = [] } = useQuery({
    queryKey: ['higher-officials'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'higher_official')
        .eq('is_active', true)
      return (data || []) as Profile[]
    },
  })

  const { data: protectedPerms = [] } = useQuery({
    queryKey: ['protected-access-list'],
    queryFn: async () => {
      const { data } = await supabase
        .from('protected_access_permissions')
        .select('*, profile:profiles(id, full_name, email, role)')
      return (data || []) as unknown as ProtectedAccessPermission[]
    },
  })

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => {
      const { data } = await supabase
        .from('audit_logs')
        .select('*, user:profiles(full_name, email, role)')
        .order('created_at', { ascending: false })
        .limit(100)
      return (data || []) as unknown as AuditLog[]
    },
  })

  const getSetting = (key: string, fallback: string) => {
    const found = settings.find((s) => s.key === key)
    if (!found) return fallback
    return typeof found.value === 'string' ? found.value : JSON.stringify(found.value)
  }

  const [allocLimit, setAllocLimit] = useState('')
  const [adjPct, setAdjPct] = useState('')
  const [adjType, setAdjType] = useState('')

  const saveSettingMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: unknown }) => {
      const { error } = await supabase
        .from('application_settings')
        .upsert({ key, value }, { onConflict: 'key' })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Setting saved')
      qc.invalidateQueries({ queryKey: ['app-settings'] })
    },
    onError: (err: Error) => toast.error(err.message),
  })

  // Service Catalog add
  const [newServiceName, setNewServiceName] = useState('')
  const addServiceMutation = useMutation({
    mutationFn: async (name: string) => {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      const { error } = await supabase
        .from('service_catalog')
        .insert({ name, slug, sort_order: services.length + 1 })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Service added')
      setNewServiceName('')
      qc.invalidateQueries({ queryKey: ['service-catalog-all'] })
      qc.invalidateQueries({ queryKey: ['service-catalog'] })
    },
    onError: (err: Error) => toast.error(err.message),
  })

  // Protected access form
  const [selectedOfficialId, setSelectedOfficialId] = useState('')
  const [selectedSections, setSelectedSections] = useState<string[]>([])
  const [pinInput, setPinInput] = useState('')

  const saveProtectedMutation = useMutation({
    mutationFn: async (e: FormEvent) => {
      e.preventDefault()
      if (!selectedOfficialId || pinInput.length < 4) {
        throw new Error('Select a Higher Official and enter a 4–8 digit PIN')
      }
      const pinHash = await hashPinClient(pinInput, selectedOfficialId)
      const { error } = await supabase.from('protected_access_permissions').upsert(
        {
          profile_id: selectedOfficialId,
          pin_hash: pinHash,
          sections: selectedSections,
          is_active: true,
          failed_attempts: 0,
          locked_until: null,
        },
        { onConflict: 'profile_id' }
      )
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Protected access & PIN configured')
      setPinInput('')
      qc.invalidateQueries({ queryKey: ['protected-access-list'] })
    },
    onError: (err: Error) => toast.error(err.message),
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application Settings"
        description="Configure lead allocation limits, the 10% rule, service catalog, Higher Official PIN access, and audit logs."
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { value: 'general', label: 'General & 10% Rule' },
          { value: 'services', label: 'Service Catalog' },
          { value: 'protected', label: 'Higher Official PINs' },
          { value: 'audit', label: 'Audit Logs' },
        ]}
      />

      {tab === 'general' && (
        <div className="grid gap-6 max-w-2xl">
          <Card header={<h3 className="text-sm font-semibold">Lead Allocation Limit</h3>}>
            <div className="flex items-end gap-3">
              <Input
                label="Max Leads per Allocation Batch"
                type="number"
                placeholder={getSetting('allocation_limit', '200')}
                value={allocLimit}
                onChange={(e) => setAllocLimit(e.target.value)}
              />
              <Button
                size="md"
                onClick={() =>
                  saveSettingMutation.mutate({
                    key: 'allocation_limit',
                    value: Number(allocLimit || getSetting('allocation_limit', '200')),
                  })
                }
              >
                Save
              </Button>
            </div>
          </Card>

          <Card header={<h3 className="text-sm font-semibold">10% Post-Completion Business Rule</h3>}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Adjustment Percentage (%)"
                  type="number"
                  placeholder={getSetting('adjustment_percentage', '10')}
                  value={adjPct}
                  onChange={(e) => setAdjPct(e.target.value)}
                />
                <Select
                  label="Rule Interpretation"
                  value={adjType || getSetting('adjustment_type', 'pending_configuration')}
                  onChange={(e) => setAdjType(e.target.value)}
                  options={[
                    { value: 'pending_configuration', label: 'Pending Configuration (Display Only)' },
                    { value: 'client_charge', label: 'Additional Client Charge' },
                    { value: 'employee_commission', label: 'Employee Performance Incentive' },
                    { value: 'internal_metric', label: 'Internal Reserve / Metric' },
                  ]}
                />
              </div>
              <Button
                size="sm"
                onClick={async () => {
                  if (adjPct) {
                    await saveSettingMutation.mutateAsync({
                      key: 'adjustment_percentage',
                      value: Number(adjPct),
                    })
                  }
                  if (adjType) {
                    await saveSettingMutation.mutateAsync({
                      key: 'adjustment_type',
                      value: adjType,
                    })
                  }
                }}
              >
                Save 10% Rule Configuration
              </Button>
            </div>
          </Card>
        </div>
      )}

      {tab === 'services' && (
        <div className="space-y-4 max-w-2xl">
          <Card header={<h3 className="text-sm font-semibold">Add New Service Category</h3>}>
            <div className="flex items-end gap-2">
              <Input
                label="Service Name"
                placeholder="e.g. SEO Optimization"
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
              />
              <Button
                icon={<Plus className="h-4 w-4" />}
                disabled={!newServiceName.trim()}
                loading={addServiceMutation.isPending}
                onClick={() => addServiceMutation.mutate(newServiceName.trim())}
              >
                Add
              </Button>
            </div>
          </Card>

          <Card header={<h3 className="text-sm font-semibold">Active Service Catalog</h3>} padding="none">
            <div className="divide-y divide-surface-border dark:divide-surface-dark-border">
              {services.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <Badge variant={s.is_active ? 'success' : 'outline'}>
                    {s.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'protected' && (
        <div className="space-y-6 max-w-3xl">
          <Card
            header={
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent-600" />
                <h3 className="text-sm font-semibold">Configure Higher Official PIN Access</h3>
              </div>
            }
          >
            <form onSubmit={saveProtectedMutation.mutate} className="space-y-4">
              <Select
                label="Higher Official Account"
                value={selectedOfficialId}
                placeholder="Select a Higher Official..."
                onChange={(e) => setSelectedOfficialId(e.target.value)}
                options={officials.map((o) => ({
                  value: o.id,
                  label: `${o.full_name} (${o.email})`,
                }))}
              />
              <MultiSelect
                label="Authorized Protected Sections"
                options={PROTECTED_SECTIONS.map((s) => ({ value: s.value, label: s.label }))}
                selected={selectedSections}
                onChange={setSelectedSections}
              />
              <Input
                label="Security PIN (4–8 digits, stored as SHA-256 salted hash)"
                type="password"
                inputMode="numeric"
                placeholder="••••••"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
              />
              <Button type="submit" loading={saveProtectedMutation.isPending}>
                Save Protected Access
              </Button>
            </form>
          </Card>

          <Card header={<h3 className="text-sm font-semibold">Configured Higher Officials</h3>} padding="none">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Authorized Sections</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Verified</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {protectedPerms.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-xs font-medium">
                      {p.profile?.full_name || p.profile_id}
                    </TableCell>
                    <TableCell className="text-xs">{p.sections.join(', ') || 'None'}</TableCell>
                    <TableCell>
                      <Badge variant={p.is_active ? 'success' : 'danger'}>
                        {p.is_active ? 'Active' : 'Disabled'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-content-secondary">
                      {p.last_verified_at ? formatDateTime(p.last_verified_at) : 'Never'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {tab === 'audit' && (
        <Card header={<h3 className="text-sm font-semibold">System Audit Trail</h3>} padding="none">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs text-content-secondary whitespace-nowrap">
                    {formatDateTime(log.created_at)}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {log.user?.full_name || 'System'}
                  </TableCell>
                  <TableCell className="text-xs font-mono">{log.action}</TableCell>
                  <TableCell className="text-xs text-content-secondary">{log.entity_type}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
