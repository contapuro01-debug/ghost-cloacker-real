import { createServiceRoleClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { InputValidator } from "@/lib/security/input-validator"

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params
    const { id } = params
    const supabase = createServiceRoleClient()
    const body = await request.json()

    const { 
      email, 
      password, 
      cpf, 
      planType, 
      durationDays, 
      maxCampaigns, 
      maxClicksPerMonth,
      isAdmin 
    } = body

    // Validações
    if (email) {
      const emailValidation = InputValidator.validateEmail(email)
      if (!emailValidation.valid) {
        return NextResponse.json({ error: emailValidation.error }, { status: 400 })
      }
    }

    if (cpf) {
      const cpfValidation = InputValidator.validateCpf(cpf)
      if (!cpfValidation.valid) {
        return NextResponse.json({ error: cpfValidation.error }, { status: 400 })
      }

      // Verificar se CPF já existe em outro usuário
      const { data: existingCpf } = await supabase
        .from('user_subscriptions')
        .select('user_id, cpf')
        .eq('cpf', cpfValidation.sanitized)
        .maybeSingle()

      if (existingCpf && existingCpf.user_id !== id) {
        return NextResponse.json({ error: "CPF já cadastrado em outro usuário" }, { status: 400 })
      }
    }

    if (password && password.length < 6) {
      return NextResponse.json({ error: "Senha deve ter no mínimo 6 caracteres" }, { status: 400 })
    }

    if (durationDays) {
      const durationValidation = InputValidator.validatePositiveInt(durationDays, 3650)
      if (!durationValidation.valid) {
        return NextResponse.json({ error: durationValidation.error }, { status: 400 })
      }
    }

    // Atualizar dados de autenticação (email e senha)
    const authUpdates: any = {}
    if (email) authUpdates.email = email
    if (password) authUpdates.password = password

    if (Object.keys(authUpdates).length > 0) {
      const { error: authError } = await supabase.auth.admin.updateUserById(id, authUpdates)
      if (authError) {
        return NextResponse.json({ error: authError.message }, { status: 400 })
      }
    }

    // Preparar updates da subscription
    const subscriptionUpdates: any = {}
    
    if (cpf) {
      const cpfValidation = InputValidator.validateCpf(cpf)
      subscriptionUpdates.cpf = cpfValidation.sanitized
    }
    
    if (planType) {
      subscriptionUpdates.plan_type = planType
    }
    
    if (durationDays !== undefined) {
      // Se for admin, colocar data muito distante
      if (isAdmin) {
        subscriptionUpdates.plan_expires_at = new Date('2099-12-31').toISOString()
      } else {
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + durationDays)
        subscriptionUpdates.plan_expires_at = expiresAt.toISOString()
      }
    }
    
    if (maxCampaigns !== undefined) {
      subscriptionUpdates.max_campaigns = maxCampaigns
    }
    
    if (maxClicksPerMonth !== undefined) {
      subscriptionUpdates.max_clicks_per_month = maxClicksPerMonth
    }
    
    if (isAdmin !== undefined) {
      subscriptionUpdates.is_admin = isAdmin
      // Se tornar admin, definir limites ilimitados
      if (isAdmin) {
        subscriptionUpdates.max_campaigns = -1
        subscriptionUpdates.max_clicks_per_month = -1
        subscriptionUpdates.plan_expires_at = new Date('2099-12-31').toISOString()
      }
    }

    // Atualizar subscription
    if (Object.keys(subscriptionUpdates).length > 0) {
      const { error: subError } = await supabase
        .from("user_subscriptions")
        .update(subscriptionUpdates)
        .eq("user_id", id)

      if (subError) {
        return NextResponse.json({ error: subError.message }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params
    const { id } = params
    const supabase = createServiceRoleClient()

    // Primeiro deletar da tabela user_subscriptions
    const { error: subscriptionError } = await supabase
      .from("user_subscriptions")
      .delete()
      .eq("user_id", id)

    if (subscriptionError) {
      console.error("Error deleting user subscription:", subscriptionError)
    }

    // Depois deletar o usuário do auth
    const { error: authError } = await supabase.auth.admin.deleteUser(id)

    if (authError) throw authError

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json({ error: "Falha ao deletar usuário. Verifique se o usuário não possui campanhas ativas." }, { status: 500 })
  }
}