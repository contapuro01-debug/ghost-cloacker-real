import { createServiceRoleClient, createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { InputValidator } from "@/lib/security/input-validator"
import { getNoCacheHeaders } from "@/lib/security/headers"

export async function GET(request: NextRequest) {
  try {
    console.log("[Admin Users API] GET request started")
    
    // CRÍTICO: Usar createClient() para pegar o usuário autenticado via cookies
    const supabase = await createClient()

    // Verificar se usuário está autenticado
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser()

    console.log("[Admin Users API] Auth check:", { 
      userId: user?.id, 
      email: user?.email,
      error: authError?.message 
    })

    if (authError || !user) {
      console.error("[Admin Users API] Unauthorized - No user session")
      return NextResponse.json(
        { error: "Unauthorized - Please login again" },
        { status: 401, headers: getNoCacheHeaders() }
      )
    }

    console.log("[Admin Users API] User authenticated:", user.email)

    // Usar Service Role Client para queries administrativas
    const serviceSupabase = createServiceRoleClient()

    // Verificar se é admin
    const { data: userSub, error: subError } = await serviceSupabase
      .from("user_subscriptions")
      .select("is_admin")
      .eq("user_id", user.id)
      .single()

    console.log("[Admin Users API] Admin check:", { 
      isAdmin: userSub?.is_admin,
      error: subError?.message 
    })

    if (subError) {
      console.error("[Admin Users API] Error fetching subscription:", subError)
      return NextResponse.json(
        { error: "Failed to verify admin status" },
        { status: 500, headers: getNoCacheHeaders() }
      )
    }

    if (!userSub?.is_admin) {
      console.error("[Admin Users API] Forbidden - User is not admin")
      return NextResponse.json(
        { error: "Forbidden - Admin only" },
        { status: 403, headers: getNoCacheHeaders() }
      )
    }

    console.log("[Admin Users API] Fetching all users...")

    const { data: subscriptions, error } = await serviceSupabase
      .from("user_subscriptions")
      .select(`
        user_id,
        cpf,
        plan_type,
        plan_expires_at,
        is_admin,
        created_at
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[Admin Users API] Error fetching subscriptions:", error)
      throw error
    }

    console.log("[Admin Users API] Found subscriptions:", subscriptions?.length)

    // Buscar emails dos usuários
    const { data: authUsers } = await serviceSupabase.auth.admin.listUsers()

    console.log("[Admin Users API] Found auth users:", authUsers?.users?.length)

    const users = subscriptions?.map((sub) => {
      const authUser = authUsers?.users.find((u) => u.id === sub.user_id)
      return {
        id: sub.user_id,
        email: authUser?.email || "N/A",
        cpf: sub.cpf,
        plan_type: sub.plan_type,
        plan_expires_at: sub.plan_expires_at,
        is_admin: sub.is_admin,
        created_at: sub.created_at,
      }
    })

    console.log("[Admin Users API] Returning users:", users?.length)

    return NextResponse.json(
      { users },
      { headers: getNoCacheHeaders() }
    )
  } catch (error) {
    console.error("[Admin Users API] Fatal error:", error)
    return NextResponse.json(
      { error: "Failed to fetch users: " + (error instanceof Error ? error.message : "Unknown error") },
      { status: 500, headers: getNoCacheHeaders() }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[Admin Users API] POST request started")
    
    // CRÍTICO: Usar createClient() para pegar o usuário autenticado via cookies
    const supabase = await createClient()

    // Verificar se usuário está autenticado
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error("[Admin Users API POST] Unauthorized")
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: getNoCacheHeaders() }
      )
    }

    // Usar Service Role Client para operações administrativas
    const serviceSupabase = createServiceRoleClient()

    // Verificar se é admin
    const { data: userSub } = await serviceSupabase
      .from("user_subscriptions")
      .select("is_admin")
      .eq("user_id", user.id)
      .single()

    if (!userSub?.is_admin) {
      console.error("[Admin Users API POST] Forbidden - Not admin")
      return NextResponse.json(
        { error: "Forbidden - Admin only" },
        { status: 403, headers: getNoCacheHeaders() }
      )
    }

    const body = await request.json()

    console.log("[Admin Users API POST] Creating user with data:", {
      email: body.email,
      cpf: body.cpf ? '***' : 'missing',
      planType: body.planType,
      durationDays: body.durationDays,
      isAdmin: body.isAdmin,
    })

    const { email, password, cpf, planType, durationDays, isAdmin } = body

    if (!email || !password || !cpf || !planType || !durationDays) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando" },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validar email
    const emailValidation = InputValidator.validateEmail(email);
    if (!emailValidation.valid) {
      return NextResponse.json(
        { error: emailValidation.error },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validar CPF
    const cpfValidation = InputValidator.validateCpf(cpf);
    if (!cpfValidation.valid) {
      return NextResponse.json(
        { error: cpfValidation.error },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validar senha
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Senha deve ter no mínimo 6 caracteres" },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validar duração
    const durationValidation = InputValidator.validatePositiveInt(durationDays, 3650); // max 10 anos
    if (!durationValidation.valid) {
      return NextResponse.json(
        { error: durationValidation.error },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Verificar se CPF já existe
    const { data: existingCpf } = await serviceSupabase
      .from('user_subscriptions')
      .select('cpf')
      .eq('cpf', cpfValidation.sanitized)
      .maybeSingle()

    if (existingCpf) {
      return NextResponse.json(
        { error: "CPF já cadastrado no sistema" },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    const { data: authData, error: authError2 } = await serviceSupabase.auth.admin.createUser({
      email: emailValidation.sanitized,
      password,
      email_confirm: true,
    })

    if (authError2) {
      console.error("[Admin Users API POST] Auth error:", authError2)
      return NextResponse.json(
        { error: authError2.message },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    console.log("[Admin Users API POST] User created in auth:", authData.user.id)

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + durationValidation.value)

    // Se for admin, definir limites ilimitados
    const subscriptionData = isAdmin ? {
      user_id: authData.user.id,
      cpf: cpfValidation.sanitized,
      plan_type: planType,
      plan_expires_at: new Date('2099-12-31').toISOString(), // Data muito distante
      is_admin: true,
      max_campaigns: -1,
      max_clicks_per_month: -1,
    } : {
      user_id: authData.user.id,
      cpf: cpfValidation.sanitized,
      plan_type: planType,
      plan_expires_at: expiresAt.toISOString(),
      is_admin: false,
    }

    console.log("[Admin Users API POST] Inserting subscription:", subscriptionData)

    const { error: insertError } = await serviceSupabase.from("user_subscriptions").insert(subscriptionData)

    if (insertError) {
      console.error("[Admin Users API POST] Insert error:", insertError)
      await serviceSupabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { error: insertError.message },
        { status: 500, headers: getNoCacheHeaders() }
      )
    }

    console.log("[Admin Users API POST] User created successfully")

    return NextResponse.json(
      {
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
          cpf: cpfValidation.sanitized,
          plan_type: planType,
          plan_expires_at: subscriptionData.plan_expires_at,
          is_admin: isAdmin || false,
        },
      },
      { headers: getNoCacheHeaders() }
    )
  } catch (error: any) {
    console.error("[Admin Users API POST] Error creating user:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create user" },
      { status: 500, headers: getNoCacheHeaders() }
    )
  }
}