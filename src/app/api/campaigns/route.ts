import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { InputValidator } from "@/lib/security/input-validator"
import { rateLimiters } from "@/lib/security/rate-limiter"
import { getNoCacheHeaders, getRateLimitHeaders } from "@/lib/security/headers"

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitResult = await rateLimiters.api.check(`campaign-post-${clientIp}`);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { 
          status: 429,
          headers: getRateLimitHeaders(30, 0, rateLimitResult.resetTime)
        }
      );
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: getNoCacheHeaders() }
      )
    }

    const body = await request.json()
    console.log("[v0] Creating campaign with data:", body)

    const {
      id,
      name,
      slug,
      safe_page_url,
      offer_page_url,
      custom_domain,
      countries,
      languages,
      devices,
      traffic_sources,
      is_active,
    } = body

    // Validação de inputs
    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: "Nome da campanha é obrigatório" },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    const sanitizedName = InputValidator.sanitizeString(name, 200);
    
    // Validar slug
    const slugValidation = InputValidator.validateSlug(slug);
    if (!slugValidation.valid) {
      return NextResponse.json(
        { error: slugValidation.error },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validar URLs
    const safePageValidation = InputValidator.validateUrl(safe_page_url);
    if (!safePageValidation.valid) {
      return NextResponse.json(
        { error: `Safe Page: ${safePageValidation.error}` },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    const offerPageValidation = InputValidator.validateUrl(offer_page_url);
    if (!offerPageValidation.valid) {
      return NextResponse.json(
        { error: `Offer Page: ${offerPageValidation.error}` },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validar custom_domain se fornecido
    if (custom_domain) {
      const domainValidation = InputValidator.validateUrl(custom_domain);
      if (!domainValidation.valid) {
        return NextResponse.json(
          { error: `Custom Domain: ${domainValidation.error}` },
          { status: 400, headers: getNoCacheHeaders() }
        )
      }
    }

    // Validar arrays
    const countriesValidation = InputValidator.validateStringArray(countries || [], 50);
    const languagesValidation = InputValidator.validateStringArray(languages || [], 50);
    const devicesValidation = InputValidator.validateStringArray(devices || [], 20);
    const trafficSourcesValidation = InputValidator.validateStringArray(traffic_sources || [], 50);

    const sanitizedData = {
      name: sanitizedName,
      slug: slugValidation.sanitized,
      safe_page_url: safePageValidation.sanitized,
      offer_page_url: offerPageValidation.sanitized,
      custom_domain: custom_domain ? InputValidator.validateUrl(custom_domain).sanitized : null,
      countries: countriesValidation.sanitized,
      languages: languagesValidation.sanitized,
      devices: devicesValidation.sanitized,
      traffic_sources: trafficSourcesValidation.sanitized,
      is_active: InputValidator.validateBoolean(is_active),
    };

    // Create or update campaign
    if (id) {
      // Update existing campaign
      const { data, error } = await supabase
        .from("campaigns")
        .update({
          ...sanitizedData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single()

      if (error) {
        console.error("[v0] Update campaign error:", error)
        return NextResponse.json(
          { error: error.message },
          { status: 400, headers: getNoCacheHeaders() }
        )
      }

      console.log("[v0] Campaign updated successfully:", data)
      return NextResponse.json(
        { success: true, campaign: data },
        { headers: getNoCacheHeaders() }
      )
    } else {
      // Create new campaign
      const campaignData = {
        user_id: user.id,
        ...sanitizedData,
      }

      console.log("[v0] Inserting campaign:", campaignData)

      const { data, error } = await supabase.from("campaigns").insert(campaignData).select().single()

      if (error) {
        console.error("[v0] Create campaign error:", error)
        return NextResponse.json(
          { error: error.message },
          { status: 400, headers: getNoCacheHeaders() }
        )
      }

      console.log("[v0] Campaign created successfully:", data)
      return NextResponse.json(
        { success: true, campaign: data },
        { headers: getNoCacheHeaders() }
      )
    }
  } catch (error) {
    console.error("[v0] Campaign API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: getNoCacheHeaders() }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitResult = await rateLimiters.api.check(`campaign-get-${clientIp}`);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { 
          status: 429,
          headers: getRateLimitHeaders(30, 0, rateLimitResult.resetTime)
        }
      );
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: getNoCacheHeaders() }
      )
    }

    // CRÍTICO: Garantir que apenas campanhas do usuário logado sejam retornadas
    const { data: campaigns, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Get campaigns error:", error)
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Headers anti-cache para evitar cache entre usuários
    return NextResponse.json(
      { campaigns },
      { 
        headers: {
          ...getNoCacheHeaders(),
          'X-User-ID': user.id, // Debug header
        }
      }
    )
  } catch (error) {
    console.error("[v0] Get campaigns API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: getNoCacheHeaders() }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitResult = await rateLimiters.api.check(`campaign-put-${clientIp}`);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { 
          status: 429,
          headers: getRateLimitHeaders(30, 0, rateLimitResult.resetTime)
        }
      );
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: getNoCacheHeaders() }
      )
    }

    const body = await request.json()
    const {
      id,
      name,
      slug,
      safe_page_url,
      offer_page_url,
      custom_domain,
      countries,
      languages,
      devices,
      traffic_sources,
      is_active,
    } = body

    if (!id) {
      return NextResponse.json(
        { error: "ID is required for update" },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // Validação (mesma do POST)
    const sanitizedName = InputValidator.sanitizeString(name, 200);
    const slugValidation = InputValidator.validateSlug(slug);
    if (!slugValidation.valid) {
      return NextResponse.json({ error: slugValidation.error }, { status: 400, headers: getNoCacheHeaders() })
    }

    const safePageValidation = InputValidator.validateUrl(safe_page_url);
    if (!safePageValidation.valid) {
      return NextResponse.json({ error: `Safe Page: ${safePageValidation.error}` }, { status: 400, headers: getNoCacheHeaders() })
    }

    const offerPageValidation = InputValidator.validateUrl(offer_page_url);
    if (!offerPageValidation.valid) {
      return NextResponse.json({ error: `Offer Page: ${offerPageValidation.error}` }, { status: 400, headers: getNoCacheHeaders() })
    }

    const countriesValidation = InputValidator.validateStringArray(countries || [], 50);
    const languagesValidation = InputValidator.validateStringArray(languages || [], 50);
    const devicesValidation = InputValidator.validateStringArray(devices || [], 20);
    const trafficSourcesValidation = InputValidator.validateStringArray(traffic_sources || [], 50);

    const { data, error } = await supabase
      .from("campaigns")
      .update({
        name: sanitizedName,
        slug: slugValidation.sanitized,
        safe_page_url: safePageValidation.sanitized,
        offer_page_url: offerPageValidation.sanitized,
        custom_domain: custom_domain ? InputValidator.validateUrl(custom_domain).sanitized : null,
        countries: countriesValidation.sanitized,
        languages: languagesValidation.sanitized,
        devices: devicesValidation.sanitized,
        traffic_sources: trafficSourcesValidation.sanitized,
        is_active: InputValidator.validateBoolean(is_active),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id) // CRÍTICO: Verificar ownership
      .select()
      .single()

    if (error) {
      console.error("[v0] Update campaign error:", error)
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    return NextResponse.json(
      { success: true, campaign: data },
      { headers: getNoCacheHeaders() }
    )
  } catch (error) {
    console.error("[v0] Update campaign API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: getNoCacheHeaders() }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitResult = await rateLimiters.api.check(`campaign-delete-${clientIp}`);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { 
          status: 429,
          headers: getRateLimitHeaders(30, 0, rateLimitResult.resetTime)
        }
      );
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: getNoCacheHeaders() }
      )
    }

    const { id } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: "ID is required" },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    // CRÍTICO: Verificar ownership antes de deletar
    const { error } = await supabase
      .from("campaigns")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      console.error("[v0] Delete campaign error:", error)
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: getNoCacheHeaders() }
      )
    }

    return NextResponse.json(
      { success: true },
      { headers: getNoCacheHeaders() }
    )
  } catch (error) {
    console.error("[v0] Delete campaign API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: getNoCacheHeaders() }
    )
  }
}