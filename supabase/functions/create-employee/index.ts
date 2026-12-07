// Supabase Edge Function: create-employee
// Admin-only employee account provisioning using service role key on server

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: callerError } = await callerClient.auth.getUser()
    if (callerError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      db: { schema: 'dominova_crm' },
    })

    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (callerProfile?.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Only admins can provision employees' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    const {
      full_name,
      username,
      email,
      password,
      role = 'employee',
      contact_number,
      joining_date,
      reporting_manager_id,
      status = 'active',
    } = body

    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase().replace(/\s+/g, '') : ''
    const cleanEmail = typeof email === 'string' && email.trim()
      ? email.trim().toLowerCase()
      : cleanUsername
      ? `${cleanUsername}@employees.dominova.local`
      : ''

    if (!full_name || !cleanEmail || !password) {
      return new Response(JSON.stringify({ error: 'full_name, username (or email), and password are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (cleanUsername) {
      const { data: existingUser } = await adminClient
        .from('profiles')
        .select('id')
        .ilike('username', cleanUsername)
        .maybeSingle()
      if (existingUser) {
        return new Response(JSON.stringify({ error: `Username "${cleanUsername}" is already taken.` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    const { data: createdAuth, error: createError } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name, role, username: cleanUsername || null },
    })

    if (createError || !createdAuth.user) {
      return new Response(JSON.stringify({ error: createError?.message || 'Failed to create auth user' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Ensure username is persisted in dominova_crm.profiles
    if (cleanUsername) {
      await adminClient
        .from('profiles')
        .update({ username: cleanUsername })
        .eq('id', createdAuth.user.id)
    }

    const { data: codeData } = await adminClient.rpc('generate_employee_code')
    const employee_code = codeData || `DOM-${Date.now().toString().slice(-4)}`

    const { data: employee, error: empError } = await adminClient
      .from('employees')
      .insert({
        profile_id: createdAuth.user.id,
        employee_code,
        contact_number: contact_number || null,
        joining_date: joining_date || new Date().toISOString().split('T')[0],
        reporting_manager_id: reporting_manager_id || null,
        status,
      })
      .select()
      .single()

    if (empError) {
      return new Response(JSON.stringify({ error: empError.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    await adminClient.from('audit_logs').insert({
      user_id: user.id,
      action: 'employee_created',
      entity_type: 'employees',
      entity_id: employee.id,
      new_values: { full_name, email, role, employee_code },
    })

    return new Response(JSON.stringify({ employee, userId: createdAuth.user.id }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
