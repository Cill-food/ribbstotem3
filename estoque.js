// estoque.js
// Dados do estoque baseados no cardapio.json com quantity adicionada

const estoqueData = {
  Promoções: [
    { nome: "Batata G", disponivel: true },
    { nome: "1 Simples + 1 Duplo", disponivel: true },
    { nome: "3 Smash Simples", disponivel: true },
    { nome: "Clone", disponivel: true },
    { nome: "1 Simples + 2 Duplos", disponivel: true },
    { nome: "3 Duplos", disponivel: true },
    { nome: "Combo Plus!", disponivel: true },
  ],
  Beirutes: [
    { nome: "Beirute de Frango", disponivel: true },
    { nome: "Beirute de Calabresa", disponivel: true },
  ],
  Artesanais: [
    { nome: "Smash Simples", disponivel: true },
    { nome: "Smash Duplo", disponivel: true },
    { nome: "Smash Triplo Bacon", disponivel: true },
    { nome: "Cremoso Simples", disponivel: true },
    { nome: "Cremoso Duplo", disponivel: true },
    { nome: "Cheese Simples", disponivel: true },
    { nome: "Cheese Duplo", disponivel: true },
    { nome: "Eggy Simples", disponivel: true },
    { nome: "Eggy Duplo", disponivel: true },
  ],
  "Costela Bovina": [
    { nome: "Ribbs - Premium Simples", disponivel: true },
    { nome: "Ribbs - Premium Duplo", disponivel: true },
    { nome: "Ribbs - Premium Triplo Bacon", disponivel: true },
  ],
  "Batata Frita": [
    { nome: "Batata Pequena", disponivel: true },
    { nome: "Batata Media", disponivel: true },
    { nome: "Batata Grande", disponivel: true },
  ],
  Bebidas: [
    { nome: "Coca Cola Lata", disponivel: true },
    { nome: "Coca Cola Lata Zero", disponivel: true },
    { nome: "Coca Cola Litro", disponivel: true },
    { nome: "Antarctica Lata", disponivel: true },
    { nome: "Antarctica Litro", disponivel: true },
  ],
  "Milk Shakes": [
    { nome: "Morango 300ml", disponivel: true },
    { nome: "Morango 400ml", disponivel: true },
    { nome: "Ninho 300ml", disponivel: true },
    { nome: "Ninho 400ml", disponivel: true },
    { nome: "Ninho Oreo 300ml", disponivel: true },
    { nome: "Ninho Oreo 400ml", disponivel: true },
    { nome: "Delicia de Abacaxi 300ml", disponivel: true },
    { nome: "Delicia de Abacaxi 400ml", disponivel: true },
    { nome: "Pacoca 300ml", disponivel: true },
    { nome: "Pacoca 400ml", disponivel: true },
    { nome: "Ovomaltine 300ml", disponivel: true },
    { nome: "Ovomaltine 400ml", disponivel: true },
  ],
  "Combos com batata": [
    { nome: "Smash Duplo + Batata Pequena + Refri Lata", disponivel: true },
    { nome: "1 clone + Batata P + Antártica Litro", disponivel: true },
    { nome: "Dois Triplos + Batata Grande", disponivel: true },
  ],
  "Ingredientes e Adicionais": [
    { nome: "Carne (Mestre)", disponivel: true, quantity: 200 },
    { nome: "Bacon", disponivel: true, quantity: 100 },
    { nome: "Carne Smash", disponivel: true, quantity: 150 },
    { nome: "Ovo", disponivel: true, quantity: 200 },
    { nome: "Cream Cheese", disponivel: true, quantity: 80 },
    { nome: "Carne Costela Bovina", disponivel: true, quantity: 50 },
    { nome: "Cheddar", disponivel: true, quantity: 120 },
    { nome: "Alface", disponivel: true, quantity: 300 },
    { nome: "Tomate", disponivel: true, quantity: 250 },
    { nome: "Cebola caramelizada", disponivel: true, quantity: 100 },
    { nome: "Molho artesanal", disponivel: true, quantity: 80 },
    { nome: "Cheddar fatiado", disponivel: true, quantity: 90 },
    { nome: "Extra Queijo", disponivel: true, quantity: 70 },
    { nome: "Presunto", disponivel: true, quantity: 60 },
    { nome: "Maionese", disponivel: true, quantity: 100 },
    { nome: "Frango desfiado", disponivel: true, quantity: 80 },
    { nome: "Calabresa fatiada", disponivel: true, quantity: 70 },
    { nome: "Cebola", disponivel: true, quantity: 150 },
  ],
};

// Carregar estoque do localStorage se existir
let estoqueSalvo = JSON.parse(
  localStorage.getItem("estoque") || JSON.stringify(estoqueData)
);

// Função para salvar todo o estoque no localStorage com debounce
let saveTimeout;
function salvarEstoqueCompleto() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    localStorage.setItem("estoque", JSON.stringify(estoqueSalvo));
    console.log("Estoque salvo automaticamente.");
  }, 500); // Debounce de 500ms para otimizar salvamentos
}

// Renderizar categorias
function renderizarEstoque() {
  const categoriasSection = document.getElementById("categorias");
  categoriasSection.innerHTML = "";

  for (const categoria in estoqueSalvo) {
    const divCategoria = document.createElement("div");
    divCategoria.className = "categoria";

    const h2 = document.createElement("h2");
    h2.textContent = categoria;
    divCategoria.appendChild(h2);

    const listaItens = document.createElement("div");
    listaItens.className = "itens-lista";

    estoqueSalvo[categoria].forEach((item, index) => {
      const divItem = document.createElement("div");
      divItem.className = "item";

      const label = document.createElement("label");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.disponivel;
      checkbox.dataset.categoria = categoria;
      checkbox.dataset.index = index;

      // Salvar automaticamente ao alterar disponibilidade
      checkbox.addEventListener("change", () => {
        estoqueSalvo[categoria][index].disponivel = checkbox.checked;
        salvarEstoqueCompleto();
      });

      const span = document.createElement("span");
      span.textContent = item.nome;

      label.appendChild(checkbox);
      label.appendChild(span);

      // Adicionar input de quantidade apenas para "Ingredientes e Adicionais"
      if (categoria === "Ingredientes e Adicionais") {
        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.className = "quantity-input";
        quantityInput.value = item.quantity || 0;
        quantityInput.min = 0;
        quantityInput.dataset.categoria = categoria;
        quantityInput.dataset.index = index;

        // Salvar automaticamente ao alterar quantidade e verificar alerta de estoque baixo
        quantityInput.addEventListener("input", () => {
          const qty = parseInt(quantityInput.value) || 0;
          estoqueSalvo[categoria][index].quantity = qty;
          salvarEstoqueCompleto();
          if (qty < 5) {
            alert(
              `Alerta: Estoque baixo para "${item.nome}"! Quantidade atual: ${qty}`
            );
            divItem.style.backgroundColor = "#ffcccc"; // Destaque vermelho para baixo estoque
          } else {
            divItem.style.backgroundColor = ""; // Remover destaque
          }
        });

        // Destaque inicial se estoque baixo
        if ((item.quantity || 0) < 5) {
          divItem.style.backgroundColor = "#ffcccc";
        }

        divItem.appendChild(quantityInput);
      }

      divItem.appendChild(label);

      listaItens.appendChild(divItem);
    });

    divCategoria.appendChild(listaItens);
    categoriasSection.appendChild(divCategoria);
  }
}

// Inicializar
renderizarEstoque();
