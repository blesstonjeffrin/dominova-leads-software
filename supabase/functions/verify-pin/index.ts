// Supabase Edge Function: verify-pin
// Server-side PIN verification with rate limiting, lockout, and access logging

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function hashPin(pin: string, salt: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(`${salt}:${pin}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: userError } = await userClient.auth.getUser()
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { pin, section } = await req.json()
    if (!pin || typeof pin !== 'string' || pin.length < 4) {
      return new Response(JSON.stringify({ error: 'Invalid PIN format' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      db: { schema: 'dominova_crm' },
    })

    const { data: perm, error: permError } = await adminClient
      .from('protected_access_permissions')
      .select('*')
      .eq('profile_id', user.id)
      .eq('is_active', true)
      .single()

    if (permError || !perm) {
      return new Response(JSON.stringify({ error: 'No protected access configured' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (section && !perm.sections.includes(section)) {
      return new Response(JSON.stringify({ error: 'Not authorized for this section' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (perm.locked_until && new Date(perm.locked_until) > new Date()) {
      return new Response(
        JSON.stringify({
          error: `Account locked due to too many failed attempts. Try again after ${perm.locked_until}`,
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const expectedHash = await hashPin(pin, user.id)
    const isMatch = expectedHash === perm.pin_hash

    if (!isMatch) {
      const nextAttempts = (perm.failed_attempts || 0) + 1
      const lockedUntil =
        nextAttempts >= 5 ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : null

      await adminClient
        .from('protected_access_permissions')
        .update({ failed_attempts: nextAttempts, locked_until: lockedUntil })
        .eq('id', perm.id)

      await adminClient.from('audit_logs').insert({
        user_id: user.id,
        action: 'protected_pin_failed',
        entity_type: 'protected_access_permissions',
        entity_id: perm.id,
        new_values: { section, failed_attempts: nextAttempts },
      })

      return new Response(
        JSON.stringify({
          error: lockedUntil
            ? 'Too many failed attempts. Locked for 30 minutes.'
            : `Incorrect PIN. ${5 - nextAttempts} attempt(s) remaining.`,
        }),
        { status: lockedUntil ? 429 : 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const now = new Date()
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000)

    await adminClient
      .from('protected_access_permissions')
      .update({
        failed_attempts: 0,
        locked_until: null,
        last_verified_at: now.toISOString(),
      })
      .eq('id', perm.id)

    await adminClient.from('audit_logs').insert({
      user_id: user.id,
      action: 'protected_pin_verified',
      entity_type: 'protected_access_permissions',
      entity_id: perm.id,
      new_values: { section },
    })

    return new Response(
      JSON.stringify({
        verified: true,
        sections: perm.sections,
        verifiedAt: now.getTime(),
        expiresAt: expiresAt.getTime(),
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
