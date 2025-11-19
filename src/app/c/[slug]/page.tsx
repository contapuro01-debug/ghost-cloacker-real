// PÁGINA SIMPLIFICADA - O MIDDLEWARE FAZ TODO O TRABALHO
// Esta página NUNCA será renderizada em produção pois o middleware intercepta /c/* antes
// Apenas fallback caso o middleware falhe

export default function CloakingPage() {
  return null
}