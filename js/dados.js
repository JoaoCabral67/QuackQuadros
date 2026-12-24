// DADOS DO ATELIÊ – troque pelos dados reais
const ATELIE = {
  nome: "Quack Quadros",
  whatsapp: "5588994499204",   // 55 + DDD + número, sem espaços
  instagram: "quack_quadros",   // só o nome do perfil, sem @
  mascote: "fotos/mascote.png"  // imagem do mascote; vazio = patinho provisório (desenho no script.js)
};

// FRETE POR REGIÃO (valores de EXEMPLO – preencha com a simulação dos Correios)
// P, M e G são os tamanhos da embalagem de cada obra
const FRETE = {
  "Norte":        { P: 45, M: 65, G: 95 },
  "Nordeste":     { P: 25, M: 40, G: 60 },
  "Centro-Oeste": { P: 40, M: 60, G: 85 },
  "Sudeste":      { P: 38, M: 55, G: 80 },
  "Sul":          { P: 48, M: 70, G: 100 }
};
// As obras agora são cadastradas pelo painel admin.html (ficam no Supabase).
