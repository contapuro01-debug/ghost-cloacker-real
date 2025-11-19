import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
  // Buscar primeiro usuário
  const { data: users } = await supabase.auth.admin.listUsers();
  
  if (!users || users.users.length === 0) {
    console.log('❌ Nenhum usuário encontrado. Crie um usuário primeiro.');
    return;
  }

  const userId = users.users[0].id;
  console.log('✅ Usuário encontrado:', userId);
  
  // Criar campanhas de teste
  const campaigns = [
    {
      user_id: userId,
      name: 'Test: Sem Filtros',
      slug: 'test-no-filters',
      safe_page_url: 'https://google.com',
      offer_page_url: 'https://example.com/offer',
      countries: [],
      languages: [],
      devices: [],
      traffic_sources: [],
      is_active: true,
    },
    {
      user_id: userId,
      name: 'Test: Filtro País BR',
      slug: 'test-filter-country-br',
      safe_page_url: 'https://google.com',
      offer_page_url: 'https://example.com/offer',
      countries: ['BR'],
      languages: [],
      devices: [],
      traffic_sources: [],
      is_active: true,
    },
    {
      user_id: userId,
      name: 'Test: Filtro País US/UK',
      slug: 'test-filter-country-us-uk',
      safe_page_url: 'https://google.com',
      offer_page_url: 'https://example.com/offer',
      countries: ['US', 'UK'],
      languages: [],
      devices: [],
      traffic_sources: [],
      is_active: true,
    },
    {
      user_id: userId,
      name: 'Test: Filtro Device Mobile',
      slug: 'test-filter-device-mobile',
      safe_page_url: 'https://google.com',
      offer_page_url: 'https://example.com/offer',
      countries: [],
      languages: [],
      devices: ['mobile'],
      traffic_sources: [],
      is_active: true,
    },
    {
      user_id: userId,
      name: 'Test: Filtro Device Desktop',
      slug: 'test-filter-device-desktop',
      safe_page_url: 'https://google.com',
      offer_page_url: 'https://example.com/offer',
      countries: [],
      languages: [],
      devices: ['desktop'],
      traffic_sources: [],
      is_active: true,
    },
  ];
  
  console.log('\n🔧 Criando campanhas de teste...\n');
  
  for (const campaign of campaigns) {
    const { data, error } = await supabase
      .from('campaigns')
      .upsert(campaign, { onConflict: 'slug' })
      .select();
    
    if (error) {
      console.log(`❌ Erro ao criar ${campaign.slug}:`, error.message);
    } else {
      console.log(`✅ Criada: ${campaign.slug}`);
    }
  }
  
  console.log('\n✅ Campanhas criadas com sucesso!\n');
}

main().catch(console.error);
