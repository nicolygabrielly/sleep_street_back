const estabelecimentos = [
    {
      id: 1,
      nome: "Cantina Bella Italia",
      categoria: "restaurante",
      faixa_preco: "$$",
      avaliacao_media: 4.8,
      cidade: "Florianópolis, SC"
    },
    {
      id: 2,
      nome: "Mercado Central Express",
      categoria: "mercado",
      faixa_preco: "$",
      avaliacao_media: 4.2,
      cidade: "Florianópolis, SC"
    },
    {
      id: 3,
      nome: "Mirante do Morro da Cruz",
      categoria: "atracao",
      faixa_preco: "$",
      avaliacao_media: 4.9,
      cidade: "Florianópolis, SC"
    },
    {
      id: 4,
      nome: "Hotel Beira Mar Palace",
      categoria: "hospedagem",
      faixa_preco: "$$$",
      avaliacao_media: 4.7,
      cidade: "Florianópolis, SC"
    },
    {
      id: 5,
      nome: "Lanchonete do Zé",
      categoria: "restaurante",
      faixa_preco: "$",
      avaliacao_media: 3.9,
      cidade: "São Paulo, SP"
    },
    {
      id: 6,
      nome: "Hostel Avenida Paulista",
      categoria: "hospedagem",
      faixa_preco: "$$",
      avaliacao_media: 4.6,
      cidade: "São Paulo, SP"
    },
    {
      id: 7,
      nome: "Museu de Arte Moderna",
      categoria: "atracao",
      faixa_preco: "$$",
      avaliacao_media: 4.8,
      cidade: "São Paulo, SP"
    },
    {
      id: 8,
      nome: "Empório Vila Madalena",
      categoria: "mercado",
      faixa_preco: "$$$",
      avaliacao_media: 4.5,
      cidade: "São Paulo, SP"
    }
  ];
  
  const inputBusca = document.getElementById("inputBusca");
  const selectCategoria = document.getElementById("selectCategoria");
  const selectPreco = document.getElementById("selectPreco");
  const selectAvaliacao = document.getElementById("selectAvaliacao");
  const listaEstabelecimentos = document.getElementById("listaEstabelecimentos");
  
  function buscarEstabelecimentos() {
    const termoBusca = inputBusca.value.trim().toLowerCase();
    const categoriaSelecionada = selectCategoria.value;
    const precoSelecionado = selectPreco.value;
    const avaliacaoMinima = selectAvaliacao.value ? parseFloat(selectAvaliacao.value) : 0;
  
    const filtrados = estabelecimentos.filter((item) => {
      const bateNome = item.nome.toLowerCase().includes(termoBusca) || item.cidade.toLowerCase().includes(termoBusca);
      const bateCategoria = categoriaSelecionada === "" || item.categoria === categoriaSelecionada;
      const batePreco = precoSelecionado === "" || item.faixa_preco === precoSelecionado;
      const bateAvaliacao = item.avaliacao_media >= avaliacaoMinima;
  
      return bateNome && bateCategoria && batePreco && bateAvaliacao;
    });
  
    // Ordena pelas melhores avaliações primeiro
    filtrados.sort((a, b) => b.avaliacao_media - a.avaliacao_media);
  
    renderizarCards(filtrados);
  }
  
  function renderizarCards(lista) {
    listaEstabelecimentos.innerHTML = "";
  
    if (lista.length === 0) {
      listaEstabelecimentos.innerHTML = `
        <div class="mensagem-vazia">
          Nenhum estabelecimento encontrado para os filtros selecionados.
        </div>
      `;
      return;
    }
  
    lista.forEach((item) => {
      const card = document.createElement("article");
      card.className = "estab-card";
  
      card.innerHTML = `
        <div>
          <div class="estab-top">
            <span class="estab-categoria">${item.categoria}</span>
            <span class="estab-nota">⭐ ${item.avaliacao_media.toFixed(1)}</span>
          </div>
          <h3>${item.nome}</h3>
          <p class="estab-cidade">📍 ${item.cidade}</p>
        </div>
        <div class="estab-footer">
          <span>Faixa de preço</span>
          <span class="estab-preco">${item.faixa_preco}</span>
        </div>
      `;
  
      listaEstabelecimentos.appendChild(card);
    });
  }
  
  // Busca preditiva em tempo real
  inputBusca.addEventListener("input", buscarEstabelecimentos);
  selectCategoria.addEventListener("change", buscarEstabelecimentos);
  selectPreco.addEventListener("change", buscarEstabelecimentos);
  selectAvaliacao.addEventListener("change", buscarEstabelecimentos);
  
  // Carrega os cards assim que a página abre
  buscarEstabelecimentos();
