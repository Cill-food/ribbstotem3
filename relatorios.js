// relatorios.js
document.addEventListener("DOMContentLoaded", () => {
  carregarRelatorios();
  document
    .getElementById("atualizarRelatorios")
    .addEventListener("click", carregarRelatorios);
  document
    .getElementById("aplicarFiltros")
    .addEventListener("click", aplicarFiltros);
  document.getElementById("exportPdf").addEventListener("click", exportToPdf);
});

let fromDate = null;
let toDate = null;
let selectedStatus = "";
let selectedClient = "";

let vendasDiariasChart = null;
let topItensChart = null;
let statusPieChart = null;
let pagamentoBarChart = null;
let estoqueCategoriaChart = null;

function aplicarFiltros() {
  fromDate = document.getElementById("from_date").value
    ? new Date(document.getElementById("from_date").value)
    : null;
  toDate = document.getElementById("to_date").value
    ? new Date(document.getElementById("to_date").value)
    : null;
  if (toDate) toDate.setHours(23, 59, 59, 999); // Incluir o dia inteiro
  selectedStatus = document.getElementById("filtro_status").value;
  selectedClient = document
    .getElementById("filtro_cliente")
    .value.trim()
    .toLowerCase();
  carregarRelatorios();
}

function carregarRelatorios() {
  const pedidos = JSON.parse(localStorage.getItem("pedidos") || "[]");
  const estoque = JSON.parse(localStorage.getItem("estoque") || "{}");

  // Filtrar pedidos por data, status e cliente
  let pedidosFiltrados = pedidos;
  if (fromDate || toDate || selectedStatus || selectedClient) {
    pedidosFiltrados = pedidos.filter((p) => {
      const dataPedido = new Date(p.id);
      const matchData =
        (!fromDate || dataPedido >= fromDate) &&
        (!toDate || dataPedido <= toDate);
      const matchStatus = !selectedStatus || p.status === selectedStatus;
      const matchClient =
        !selectedClient || p.nomeCliente.toLowerCase().includes(selectedClient);
      return matchData && matchStatus && matchClient;
    });
  }

  // Relatório de Vendas
  const totalPedidos = pedidosFiltrados.length;
  const receitaTotal = pedidosFiltrados
    .reduce((sum, p) => sum + parseFloat(p.total), 0)
    .toFixed(2);
  document.getElementById("total-pedidos").textContent = totalPedidos;
  document.getElementById("receita-total").textContent = receitaTotal;

  // Vendas Diárias (Gráfico de Linha com Zoom)
  const dailySales = {};
  pedidosFiltrados.forEach((p) => {
    const date = new Date(p.id).toLocaleDateString("pt-BR");
    dailySales[date] = (dailySales[date] || 0) + parseFloat(p.total);
  });
  const sortedDates = Object.keys(dailySales).sort(
    (a, b) =>
      new Date(a.split("/").reverse().join("-")) -
      new Date(b.split("/").reverse().join("-"))
  );
  const salesData = sortedDates.map((date) => dailySales[date]);

  if (vendasDiariasChart) vendasDiariasChart.destroy();
  vendasDiariasChart = new Chart(
    document.getElementById("vendasDiariasChart").getContext("2d"),
    {
      type: "line",
      data: {
        labels: sortedDates,
        datasets: [
          {
            label: "Vendas Diárias (R$)",
            data: salesData,
            borderColor: "#ff4500",
            backgroundColor: "rgba(255, 69, 0, 0.2)",
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true },
        },
        plugins: {
          zoom: {
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              mode: "xy",
            },
            pan: {
              enabled: true,
              mode: "xy",
            },
          },
        },
      },
    }
  );

  // Itens Mais Vendidos (Gráfico de Barras com Zoom)
  const itensContagem = {};
  pedidosFiltrados.forEach((p) => {
    p.itens.split("\n").forEach((item) => {
      itensContagem[item] = (itensContagem[item] || 0) + 1;
    });
  });
  const itensOrdenados = Object.entries(itensContagem)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const itemLabels = itensOrdenados.map(([item]) => item);
  const itemCounts = itensOrdenados.map(([, count]) => count);

  if (topItensChart) topItensChart.destroy();
  topItensChart = new Chart(
    document.getElementById("topItensChart").getContext("2d"),
    {
      type: "bar",
      data: {
        labels: itemLabels,
        datasets: [
          {
            label: "Quantidade Vendida",
            data: itemCounts,
            backgroundColor: "rgba(255, 213, 0, 0.6)",
            borderColor: "#ffd500",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true },
        },
        plugins: {
          zoom: {
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              mode: "y",
            },
            pan: {
              enabled: true,
              mode: "y",
            },
          },
        },
      },
    }
  );

  // Distribuição por Status (Gráfico de Pizza)
  const statusCounts = {};
  pedidosFiltrados.forEach((p) => {
    statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
  });
  const statusLabels = Object.keys(statusCounts);
  const statusData = Object.values(statusCounts);
  const statusColors = ["#ffc72c", "#17a2b8", "#28a745", "#e74c3c"]; // Amarelo, Azul, Verde, Vermelho

  if (statusPieChart) statusPieChart.destroy();
  statusPieChart = new Chart(
    document.getElementById("statusPieChart").getContext("2d"),
    {
      type: "pie",
      data: {
        labels: statusLabels,
        datasets: [
          {
            data: statusData,
            backgroundColor: statusColors,
          },
        ],
      },
      options: {
        responsive: true,
      },
    }
  );

  // Receita por Método de Pagamento (Gráfico de Barras)
  const pagamentoReceita = {};
  pedidosFiltrados.forEach((p) => {
    p.pagamentos.forEach((pag) => {
      pagamentoReceita[pag.method] =
        (pagamentoReceita[pag.method] || 0) + pag.value;
    });
  });
  const pagLabels = Object.keys(pagamentoReceita);
  const pagData = Object.values(pagamentoReceita);

  if (pagamentoBarChart) pagamentoBarChart.destroy();
  pagamentoBarChart = new Chart(
    document.getElementById("pagamentoBarChart").getContext("2d"),
    {
      type: "bar",
      data: {
        labels: pagLabels,
        datasets: [
          {
            label: "Receita (R$)",
            data: pagData,
            backgroundColor: "rgba(40, 167, 69, 0.6)",
            borderColor: "#28a745",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true },
        },
        plugins: {
          zoom: {
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              mode: "y",
            },
            pan: {
              enabled: true,
              mode: "y",
            },
          },
        },
      },
    }
  );

  // Relatório de Estoque Avançado
  // Baixo Estoque (menos de 5 unidades)
  const ulBaixoEstoque = document.getElementById("baixo-estoque");
  ulBaixoEstoque.innerHTML = "";
  for (const cat in estoque) {
    estoque[cat].forEach((item) => {
      const qty = item.quantity || 0;
      if (qty < 5 && qty > 0) {
        const li = document.createElement("li");
        li.textContent = `${cat} - ${item.nome} (Quantidade: ${qty})`;
        ulBaixoEstoque.appendChild(li);
      }
    });
  }

  // Itens Indisponíveis
  const ulIndisponiveis = document.getElementById("itens-indisponiveis");
  ulIndisponiveis.innerHTML = "";
  for (const cat in estoque) {
    estoque[cat].forEach((item) => {
      if (!item.disponivel) {
        const li = document.createElement("li");
        li.textContent = `${cat} - ${item.nome}`;
        ulIndisponiveis.appendChild(li);
      }
    });
  }

  // Gráfico de Estoque por Categoria (Barras com Zoom)
  const categoryQuantities = {};
  for (const cat in estoque) {
    categoryQuantities[cat] = estoque[cat].reduce(
      (sum, i) => sum + (i.quantity || 0),
      0
    );
  }
  const catLabels = Object.keys(categoryQuantities);
  const catData = Object.values(categoryQuantities);

  if (estoqueCategoriaChart) estoqueCategoriaChart.destroy();
  estoqueCategoriaChart = new Chart(
    document.getElementById("estoqueCategoriaChart").getContext("2d"),
    {
      type: "bar",
      data: {
        labels: catLabels,
        datasets: [
          {
            label: "Quantidade Total",
            data: catData,
            backgroundColor: "rgba(40, 167, 69, 0.6)",
            borderColor: "#28a745",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true },
        },
        plugins: {
          zoom: {
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              mode: "y",
            },
            pan: {
              enabled: true,
              mode: "y",
            },
          },
        },
      },
    }
  );

  // Histórico de Pedidos
  const tbody = document.querySelector("#tabela-pedidos tbody");
  tbody.innerHTML = "";
  pedidosFiltrados.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.nomeCliente}</td>
            <td>R$ ${p.total}</td>
            <td>${p.status}</td>
            <td>${new Date(p.id).toLocaleString("pt-BR")}</td>
        `;
    tbody.appendChild(tr);
  });
}

function exportToPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Título
  doc.setFontSize(18);
  doc.text("Relatórios Gerenciais", 105, 15, { align: "center" });

  // Relatório de Vendas
  doc.setFontSize(14);
  doc.text("Relatório de Vendas", 10, 30);
  doc.setFontSize(12);
  doc.text(
    `Total de Pedidos: ${document.getElementById("total-pedidos").textContent}`,
    10,
    40
  );
  doc.text(
    `Receita Total: R$ ${document.getElementById("receita-total").textContent}`,
    10,
    50
  );

  // Adicionar gráficos de vendas
  const vendasImg = document
    .getElementById("vendasDiariasChart")
    .toDataURL("image/png");
  doc.addImage(vendasImg, "PNG", 10, 55, 190, 60);

  const topItensImg = document
    .getElementById("topItensChart")
    .toDataURL("image/png");
  doc.addImage(topItensImg, "PNG", 10, 120, 190, 60);

  const statusImg = document
    .getElementById("statusPieChart")
    .toDataURL("image/png");
  doc.addImage(statusImg, "PNG", 10, 185, 190, 60);

  const pagamentoImg = document
    .getElementById("pagamentoBarChart")
    .toDataURL("image/png");
  doc.addImage(pagamentoImg, "PNG", 10, 250, 190, 60);

  doc.addPage();

  // Relatório de Estoque
  doc.setFontSize(14);
  doc.text("Relatório de Estoque Avançado", 10, 20);
  doc.setFontSize(12);

  // Baixo Estoque
  doc.text("Itens com Baixo Estoque (menos de 5 unidades):", 10, 30);
  let y = 40;
  document.querySelectorAll("#baixo-estoque li").forEach((li) => {
    doc.text(li.textContent, 10, y);
    y += 10;
  });

  // Itens Indisponíveis
  doc.text("Itens Indisponíveis:", 10, y + 10);
  y += 20;
  document.querySelectorAll("#itens-indisponiveis li").forEach((li) => {
    doc.text(li.textContent, 10, y);
    y += 10;
  });

  // Gráfico de Estoque
  const estoqueImg = document
    .getElementById("estoqueCategoriaChart")
    .toDataURL("image/png");
  doc.addImage(estoqueImg, "PNG", 10, y + 10, 190, 60);

  doc.addPage();

  // Histórico de Pedidos
  doc.setFontSize(14);
  doc.text("Histórico de Pedidos", 10, 20);

  // Usar autoTable para a tabela
  const tableData = [];
  document.querySelectorAll("#tabela-pedidos tbody tr").forEach((tr) => {
    const row = [];
    tr.querySelectorAll("td").forEach((td) => row.push(td.textContent));
    tableData.push(row);
  });

  doc.autoTable({
    head: [["ID", "Cliente", "Total", "Status", "Data"]],
    body: tableData,
    startY: 30,
  });

  // Salvar PDF
  doc.save("relatorios_ribbszn.pdf");
}
