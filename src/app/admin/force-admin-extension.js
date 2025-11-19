// 🚨 EXTENSÃO DE ADMIN - Cole no Console do Navegador (F12) enquanto logado
// Esta extensão força sua conta a se tornar ADMIN diretamente no banco de dados

(async function forceAdminAccount() {
  console.log('🛡️ [GHOST ADMIN] Iniciando processo de ativação ADMIN...');
  
  try {
    // Obter bearer token do localStorage
    const token = localStorage.getItem('bearer_token');
    
    if (!token) {
      console.error('❌ [GHOST ADMIN] Você precisa estar logado! Faça login primeiro.');
      return;
    }
    
    console.log('✅ [GHOST ADMIN] Token encontrado, fazendo requisição...');
    
    // Fazer requisição para API
    const response = await fetch('/api/admin/force-admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ makeCurrentUserAdmin: true })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('🎉 [GHOST ADMIN] SUCESSO! Sua conta agora é ADMIN!');
      console.log('📊 [GHOST ADMIN] Dados da subscrição:', data.subscription);
      console.log('');
      console.log('✨ BENEFÍCIOS ATIVADOS:');
      console.log('   ♾️  Campanhas ilimitadas');
      console.log('   ♾️  Cliques ilimitados');
      console.log('   👑 Badge ADMIN');
      console.log('   ✅ Acesso permanente (nunca expira)');
      console.log('');
      console.log('🔄 PRÓXIMOS PASSOS:');
      console.log('   1. Faça LOGOUT da plataforma');
      console.log('   2. Faça LOGIN novamente');
      console.log('   3. Acesse o Dashboard');
      console.log('   4. Veja suas novas permissões ADMIN!');
      
      // Mostrar alerta de sucesso
      alert('🎉 ADMIN ATIVADO COM SUCESSO!\n\n' +
            '✅ Sua conta agora tem:\n' +
            '   • Campanhas ilimitadas\n' +
            '   • Cliques ilimitados\n' +
            '   • Badge ADMIN\n\n' +
            'Faça LOGOUT e LOGIN novamente para aplicar as mudanças!');
      
    } else {
      console.error('❌ [GHOST ADMIN] Erro ao ativar ADMIN:', data.error);
      console.error('📄 [GHOST ADMIN] Resposta completa:', data);
      alert('❌ Erro: ' + (data.error || 'Erro desconhecido'));
    }
    
  } catch (error) {
    console.error('💥 [GHOST ADMIN] Erro de conexão:', error);
    alert('❌ Erro de conexão: ' + error.message);
  }
})();
