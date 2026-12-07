import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import type { PaymentType, PaymentWithDetails } from '../../../lib/types'
import { useAuthStore } from '../../../stores/authStore'

export function usePayments(statusFilter = 'all') {
  const { role, employee } = useAuthStore()
  const isAdminOrOfficial = role === 'admin' || role === 'higher_official'

  return useQuery({
    queryKey: ['payments', role, employee?.id, statusFilter],
    queryFn: async () => {
      let query = supabase
        .from('payments')
        .select(`
          *,
          deal:deals(id, organization_name, total_project_amount, service_description),
          employee:employees!payments_submitted_by_fkey(
            id,
            employee_code,
            profile:profiles!employees_profile_id_fkey(full_name)
          ),
          verifier:profiles!payments_verified_by_fkey(full_name)
        `)
        .order('created_at', { ascending: false })

      if (!isAdminOrOfficial && employee?.id) {
        query = query.eq('submitted_by', employee.id)
      }

      if (statusFilter !== 'all') {
        if (statusFilter === 'pending') {
          query = query.in('verification_status', ['submitted', 'pending_verification'])
        } else {
          query = query.eq('verification_status', statusFilter)
        }
      }

      const { data, error } = await query
      if (error) throw error
      return (data || []) as unknown as PaymentWithDetails[]
    },
  })
}

export function useSubmitAdvancePayment() {
  const qc = useQueryClient()
  const { employee, user } = useAuthStore()

  return useMutation({
    mutationFn: async (input: {
      lead_id: string
      organization_name: string
      service_description: string
      total_project_amount: number
      advance_amount: number
      payment_type: PaymentType
      payment_date: string
      payment_method: string
      transaction_reference?: string
      proof_file?: File | null
      notes?: string
    }) => {
      if (!employee?.id) throw new Error('Employee profile required')
      if (input.advance_amount <= 0) throw new Error('Amount must be greater than 0')
      if (input.advance_amount > input.total_project_amount) {
        throw new Error('Advance amount cannot exceed total project amount')
      }

      // Check for duplicate transaction reference if provided
      if (input.transaction_reference?.trim()) {
        const { data: existingRef } = await supabase
          .from('payments')
          .select('id')
          .eq('transaction_reference', input.transaction_reference.trim())
          .maybeSingle()
        if (existingRef) {
          throw new Error('A payment with this transaction reference already exists.')
        }
      }

      // 1. Find or create deal for this lead
      const { data: existingDeal } = await supabase
        .from('deals')
        .select('*')
        .eq('lead_id', input.lead_id)
        .maybeSingle()

      let dealId = existingDeal?.id
      if (!dealId) {
        const { data: newDeal, error: dealErr } = await supabase
          .from('deals')
          .insert({
            lead_id: input.lead_id,
            employee_id: employee.id,
            organization_name: input.organization_name,
            service_description: input.service_description,
            total_project_amount: input.total_project_amount,
            status: 'active',
          })
          .select()
          .single()
        if (dealErr) throw dealErr
        dealId = newDeal.id
      }

      // 2. Upload proof if provided
      let proofPath: string | null = null
      if (input.proof_file) {
        const safeName = `${dealId}/${Date.now()}_${input.proof_file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
        const { data: uploadRes } = await supabase.storage
          .from('payment-proofs')
          .upload(safeName, input.proof_file)
        if (uploadRes?.path) proofPath = uploadRes.path
      }

      // 3. Create payment record as pending_verification (never verified until Admin approves)
      const { data: payment, error: payErr } = await supabase
        .from('payments')
        .insert({
          deal_id: dealId,
          lead_id: input.lead_id,
          submitted_by: employee.id,
          payment_type: input.payment_type,
          amount: input.advance_amount,
          currency: 'INR',
          payment_date: input.payment_date,
          payment_method: input.payment_method,
          transaction_reference: input.transaction_reference?.trim() || null,
          proof_file_path: proofPath,
          notes: input.notes?.trim() || null,
          verification_status: 'pending_verification',
        })
        .select()
        .single()

      if (payErr) throw payErr

      // 4. Notify Admins
      const { data: admins } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'admin')
        .eq('is_active', true)

      if (admins && admins.length > 0) {
        await supabase.from('notifications').insert(
          admins.map((a) => ({
            recipient_id: a.id,
            title: 'Advance Payment Submitted',
            message: `${input.organization_name}: ₹${input.advance_amount} submitted for verification.`,
            type: 'payment_submitted',
            related_entity_type: 'payment',
            related_entity_id: payment.id,
          }))
        )
      }

      await supabase.from('audit_logs').insert({
        user_id: user?.id,
        action: 'payment_submitted',
        entity_type: 'payments',
        entity_id: payment.id,
        new_values: {
          amount: input.advance_amount,
          organization_name: input.organization_name,
        },
      })

      return payment
    },
    onSuccess: () => {
      toast.success('Payment submitted for Admin verification')
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['deals'] })
      qc.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit payment')
    },
  })
}

export function useVerifyPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      paymentId,
      action,
      reason,
    }: {
      paymentId: string
      action: 'verified' | 'rejected' | 'refunded'
      reason?: string
    }) => {
      const { error } = await supabase.rpc('verify_payment_tx', {
        p_payment_id: paymentId,
        p_action: action,
        p_reason: reason || null,
      })
      if (error) throw error
    },
    onSuccess: (_data, vars) => {
      toast.success(`Payment ${vars.action}`)
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['deals'] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Verification failed')
    },
  })
}
