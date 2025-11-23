// cozinha.js
document.addEventListener("DOMContentLoaded", () => {
  carregarPedidos();
  document
    .getElementById("atualizarPedidos")
    .addEventListener("click", carregarPedidos);

  // Polling para novos pedidos a cada 5 segundos
  setInterval(carregarPedidos, 5000);
});

function carregarPedidos() {
  const pedidos = JSON.parse(localStorage.getItem("pedidos") || "[]");
  const lista = document.getElementById("listaPedidos");
  lista.innerHTML = "";

  const pendentes = pedidos.filter(
    (p) => p.status === "pendente" || p.status === "aceito"
  );

  if (pendentes.length === 0) {
    lista.innerHTML =
      '<p style="text-align: center; color: #aaa;">Nenhum pedido pendente no momento.</p>';
    return;
  }

  pendentes.forEach((p) => {
    const card = document.createElement("div");
    card.className = "pedido-card";

    const itensDetalhados = p.itens
      .split("\n")
      .map((item) => {
        if (!item.trim()) return "";
        // Parse para detalhes: burger base + mods
        const [base, mods] = item.split(/ (sem| \+)/);
        return `<div class="item-detalhe">${
          base || item
        }<span class="item-mod">${mods ? ` ${mods}` : ""}</span></div>`;
      })
      .join("");

    card.innerHTML = `
      <div class="pedido-header">
        <div class="pedido-id">Pedido #${p.id}</div>
        <div class="pedido-status status-${p.status}">${
      p.status.charAt(0).toUpperCase() + p.status.slice(1)
    }</div>
      </div>
      <div class="pedido-cliente">Cliente: ${p.nomeCliente}</div>
      <div class="pedido-itens">
        <h4>Itens:</h4>
        ${itensDetalhados}
      </div>
      <div class="pedido-total">Total: R$ ${p.total}</div>
      <div class="pedido-botoes">
        ${
          p.status === "pendente"
            ? '<button class="btn-aceitar" onclick="mudarStatus(' +
              p.id +
              ", 'aceito')\">Aceitar</button>"
            : ""
        }
        ${
          p.status === "aceito"
            ? '<button class="btn-concluir" onclick="mudarStatus(' +
              p.id +
              ", 'concluido')\">Concluir</button>"
            : ""
        }
        <button class="btn-cancelar" onclick="mudarStatus(${
          p.id
        }, 'cancelado')">Cancelar</button>
      </div>
    `;

    lista.appendChild(card);
  });

  // Tocar som se houver novos pedidos pendentes
  if (pendentes.some((p) => p.status === "pendente")) {
    playSound("newOrderSound");
  }
}

function mudarStatus(id, novoStatus) {
  const pedidos = JSON.parse(localStorage.getItem("pedidos") || "[]");
  const pedido = pedidos.find((p) => p.id === id);
  if (pedido) {
    pedido.status = novoStatus;
    localStorage.setItem("pedidos", JSON.stringify(pedidos));
    carregarPedidos();
  }
}

function playSound(id) {
  const sound = document.getElementById(id);
  if (sound) sound.play().catch(() => {});
}
