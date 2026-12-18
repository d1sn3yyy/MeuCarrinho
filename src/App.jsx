import { useState, useEffect } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function App() {
  const [pagina, setPagina] = useState('Inicio');

  const [nome, setNome] = useState("");
  const [marca, setMarca] = useState("");
  const [quantidade, setQuantidade] = useState("");

  const [indiceProdutoEditando, setIndiceProdutoEditando] = useState(null);

  const [produtos, setProdutos] = useState(() =>
    carregarDados("meucarrinho_produtos")
  );

  useEffect(() => {
    localStorage.setItem("meucarrinho_produtos", JSON.stringify(produtos));
  }, [produtos]);

  const [produtoSelecionado, setProdutoSelecionado] = useState("");
  const [preco, setPreco] = useState("");
  const [loja, setLoja] = useState("");
  const [dataCompra, setDataCompra] = useState("");

  const [ordemData, setOrdemData] = useState("maisRecentes");

  const [compras, setCompras] = useState(() =>
    carregarDados("meucarrinho_compras")
  );

  const [indiceCompraEditando, setIndiceCompraEditando] = useState(null);

  const [filtroMes, setFiltroMes] = useState("");
  const [filtroLoja, setFiltroLoja] = useState("");

  useEffect(() => {
    localStorage.setItem("meucarrinho_compras", JSON.stringify(compras));
  }, [compras]);

  function adicionarProduto() {
    if (
      nome.trim() === "" ||
      marca.trim() === "" || 
      quantidade.trim() === ""
    ) {
      alert("Preencha todos os campos!");
      return;
  }

  const novoProduto = {
    nome: nome,
    marca: marca,
    quantidade: quantidade,
  };

  if (indiceProdutoEditando !== null) {
    const produtosAtualizados = produtos.map((produto, index) =>
      index === indiceProdutoEditando ? novoProduto : produto
  );

    setProdutos(produtosAtualizados);
    setIndiceProdutoEditando(null);  
  } else {
    setProdutos([...produtos, novoProduto]);
  }

  setNome("");
  setMarca("");
  setQuantidade("");
}

const comprasFiltradas = compras.filter((compra) => {
  const correspondeMes =
    filtroMes === "" || compra.data.startsWith(filtroMes);

    const correspondeLoja =
    filtroLoja === "" || compra.loja === filtroLoja;

  return correspondeMes && correspondeLoja;
})
.sort((a, b) => {
  if (ordemData === "maisRecentes") {
    return new Date(b.data) - new Date(a.data);
  } 

  return new Date(a.data) - new Date(b.data);
});

const totalFiltrado = comprasFiltradas.reduce((soma, compra) => {
  return soma + compra.preco;
}, 0);

const quantidadeComprasFiltradas = comprasFiltradas.length;

function removerProduto(index) {
  const novaLista = produtos.filter((produto, i) => i !== index);

  setProdutos(novaLista);
}

function editarProduto(index) {
  const produto = produtos[index];
  
  setNome(produto.nome);
  setMarca(produto.marca);
  setQuantidade(produto.quantidade);

  setIndiceProdutoEditando(index);
}

function registrarCompra() {
  if (
    produtoSelecionado === "" ||
    preco === "" ||
    loja.trim() === "" ||
    dataCompra === ""
  ) {
    alert("Preencha todos os campos!");
    return;
  }

  if (Number(preco) <= 0) {
    alert("O preço deve ser maior que zero!");
    return;
  }

  const produto = produtos[Number(produtoSelecionado)];

  const novaCompra = {
    produto: produto.nome,
    marca: produto.marca,
    quantidade: produto.quantidade,
    preco: Number(preco),
    loja: loja,
    data: dataCompra,
  };

  if (indiceCompraEditando !== null) {
    const comprasAtualizadas = compras.map((compra, index) =>
      index === indiceCompraEditando ? novaCompra : compra
    );

    setCompras(comprasAtualizadas);
    setIndiceCompraEditando(null);
  } else {
    setCompras([...compras, novaCompra]);
  }

  setProdutoSelecionado("");
  setPreco("");
  setLoja("");
  setDataCompra("");
  setIndiceCompraEditando(null);

  alert("Compra registrada com sucesso!");
}

function removerCompra(index) {
  const confirmar = window.confirm(
    "Tem certeza que deseja remover esta compra?"
  );

  if (confirmar) {
    setCompras(compras.filter((_, i) => i !== index));
  }
}

function editarCompra(index) {
  const compra = compras[index];

  setProdutoSelecionado(
    String(produtos.findIndex((produto) =>
      produto.nome === compra.produto &&
      produto.marca === compra.marca &&
      produto.quantidade === compra.quantidade
    ))
  );

  setPreco(String(compra.preco));
  setLoja(compra.loja);
  setDataCompra(compra.data);

  setIndiceCompraEditando(index);
  setPagina("Compras");
}

function compararPrecos(compraAtual) {
  const comprasDoProduto = compras
    .filter((compra) =>
      compra.produto === compraAtual.produto &&
      compra.marca === compraAtual.marca &&
      compra.quantidade === compraAtual.quantidade
    )
    .sort((a, b) => new Date(a.data) - new Date(b.data));

  const indice = comprasDoProduto.indexOf(compraAtual);

  if (indice === 0) {
    return null;
  }

  const compraAnterior = comprasDoProduto[indice - 1];

  const diferenca = compraAtual.preco - compraAnterior.preco;

  const percentual = (diferenca / compraAnterior.preco) * 100;

  return {
    diferenca: diferenca,
    percentual: percentual,
  };
}

function calcularGastosDoMes(mes, ano) {
  const comprasDoMes = compras.filter((compra) => {
    const data = new Date(compra.data + "T00:00:00");

    return ( 
      data.getMonth() === mes &&
      data.getFullYear() === ano
    );
  });

  const total = comprasDoMes.reduce((soma, compra) => {
    return soma + compra.preco;
  }, 0);

  return total;
}

const hoje = new Date();
const mesAtual = hoje.getMonth();
const anoAtual = hoje.getFullYear();

const mesAnterior = mesAtual === 0 ? 11 : mesAtual - 1;
const anoAnterior = mesAtual === 0 ? anoAtual - 1 : anoAtual;

const gastosMesAtual = calcularGastosDoMes(mesAtual, anoAtual);
const gastosMesAnterior = calcularGastosDoMes(mesAnterior, anoAnterior);
const diferencaMensal = gastosMesAtual - gastosMesAnterior;

const percentualMensal =
  gastosMesAnterior > 0
    ? (diferencaMensal / gastosMesAnterior) * 100
    : 0;

const dadosGrafico = Array.from({ length: 6 }, (_, index) => {
  const data = new Date(anoAtual, mesAtual - (5 - index), 1);

  const mes = data.getMonth();
  const ano = data.getFullYear();

  return {
    mes: data.toLocaleDateString("pt-BR", { month: "long" }),
    gastos: calcularGastosDoMes(mes, ano),
  };
});

function carregarDados(chave) {
  try {
    const dadosSalvos = localStorage.getItem(chave);

    return dadosSalvos ? JSON.parse(dadosSalvos) : [];
  } catch (erro) {
    console.error("Erro ao carregar dados:", erro);
    return [];
  }
}

  return (
        <div>
          <header>
            <h1> MeuCarrinho</h1>
            <p>Seu histórico de compras. Seu controle sobre os preços.</p>
          </header>

          <main>
            <aside>
              <h2>Menu</h2>
              <button 
              className={pagina === "Inicio" ? "ativo" : ""}
              onClick={() => setPagina("Inicio")}
              >
                Início
              </button>

              <button 
              className={pagina === "Produtos" ? "ativo" : ""}
              onClick={() => setPagina("Produtos")}
              >
                Produtos
              </button>

              <button 
              className={pagina === "Histórico" ? "ativo" : ""}
              onClick={() => setPagina("Histórico")}
              >
                Histórico
              </button>
              
              <button 
              className={pagina === "Configurações" ? "ativo" : ""}
              onClick={() => setPagina("Configurações")}
              >
                Configurações
              </button>

              <button
              className={pagina === "Compras" ? "ativo" : ""}
              onClick={() => setPagina("Compras")}
              >
                Compras
              </button>
            </aside>

            <section>
              {pagina === "Inicio" && (
                <>

              <h2>Bem-vindo ao MeuCarrinho!</h2>
              <p>Acompanhe seus gastos e os preços dos produtos.</p>
            
            <div className="cards">
              <div className= "card">
                <h3>Gastos do mês</h3>
                <p>R$ {gastosMesAtual.toFixed(2).replace(".", ",")}</p>
              </div>

              <div className= "card">
                <h3>Comparação Mensal</h3>
                <p>{diferencaMensal >= 0 ? '+' : ""}
                   {percentualMensal.toFixed(2).replace(".", ",")}%
                </p>
              </div>
            </div>

            <div className="grafico-container">
              <h3>Evolução dos Gastos</h3>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosGrafico}>
                  <CartesianGrid
                   stroke="#26352c"
                    strokeDasharray="3 3"
                    vertical={false} 
                  />
                  <XAxis 
                    dataKey="mes"
                    tick={{ fill: "#91a198", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={120}
                    tickFormatter={(valor) => 
                     `R$ ${Number(valor).toLocaleString("pt-BR")}`
                    }
                    tick={{fill: "#b8c9be"}}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    cursor={false}
                    contentStyle={{
                      backgroundColor: "#141b17",
                      border: "1px solid #26352c",
                      borderRadius: "10px",
                      color: "#f1f5f2",
                    }}
                    labelStyle={{ color: "#f1f5f2" }}
                    formatter={(valor) => [
                      Number(valor).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }),
                      "Gastos"
                    ]}
                  />
                  <Bar 
                    dataKey="gastos"
                    fill="#20c779"
                    radius={[8, 8, 0, 0]}
                    activeBar={{ fill: "#a3e6c1" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {pagina === "Produtos" && (
          <>
            <h2>Produtos</h2>
            <p>Aqui você poderá cadastrar e consultar seus produtos.</p>

            <div className="produto-container">
              <h3>Cadastrar novo produto</h3>

              <div className="produto-form">
                <input
                  type="text"
                  placeholder="Nome do produto"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />

                <input
                  type="text"
                  placeholder="Marca"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                />

                <input
                  type="text"
                  placeholder="Quantidade (ex: 5 kg)"
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                />

                <button onClick={adicionarProduto}>
                  {indiceProdutoEditando !== null
                    ? "Salvar Alterações"
                    : "Adicionar Produto"}
                </button>
              </div>
            </div>

            <div className="lista-produtos">
              <h3>Produtos cadastrados</h3>

              {produtos.map((produto, index) => (
                <div className="produto-item" key={index}>
                  <strong>{produto.nome}</strong>
                  <p>Marca: {produto.marca}</p>
                  <p>Quantidade: {produto.quantidade}</p>
                  <button onClick={() => removerProduto(index)}>
                    Excluir
                  </button>
                  <button onClick={() => editarProduto(index)}>
                    Editar
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {pagina === "Histórico" && (
          <>
            <h2>Histórico</h2>
            <p>Aqui você pode visualizar suas compras anteriores.</p>
            <div className="filtros-historico">
              <input
                type="month"
                value={filtroMes}
                onChange={(e) => setFiltroMes(e.target.value)}
              />

              <select
                value={filtroLoja}
                onChange={(e) => setFiltroLoja(e.target.value)}
              >
                <option value="">Todas os supermercados</option>

                {[...new Map(
                  compras.map((compra) => [
                    compra.loja.trim().toLowerCase(),
                    compra.loja.trim()
                  ])
                ).values()].map((loja) => (
                  <option key={loja} value={loja}>
                    {loja}
                  </option>
                ))}
              </select>

              <select
                value={ordemData}
                onChange={(e) => setOrdemData(e.target.value)}
              >
                <option value="maisRecentes">Mais recentes</option>
                <option value="maisAntigas">Mais antigas</option>
              </select>
            </div>

            <div className="resumo-historico">
              <div>
                <h3>Total gasto</h3>
                <p>
                  {totalFiltrado.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </p>
              </div>

              <div>
                <h3>Compras encontradas</h3>
                <p>{quantidadeComprasFiltradas}</p>
              </div>
            </div>
          
            <div className="lista-produtos">
              {comprasFiltradas.map((compra) => {
                const indexOriginal = compras.indexOf(compra);

                return (
                <div className="produto-item" key={indexOriginal}>
                  <h4>{compra.produto}</h4>

                  <p>Marca: {compra.marca}</p>
                  <p>Quantidade: {compra.quantidade}</p>
                  <p>Preço pago: R$ {compra.preco.toFixed(2)}</p>
                  <p>Supermercado: {compra.loja}</p>
                  <p>Data: {compra.data}</p>
                  <button onClick={() => removerCompra(indexOriginal)}>
                    Excluir Compra
                  </button>
                  <button onClick={() => editarCompra(indexOriginal)}>
                    Editar compra
                  </button>

                {(() => {
                  const comparacao = compararPrecos(compra);

                  if (comparacao === null) {
                    return <p>Sem compra anterior para comparar.</p>;
                  }

                  return (
                    <div>
                      <p>
                        Diferença: R$ {comparacao.diferenca.toFixed(2)}
                      </p>

                      <p>
                        Variação: {comparacao.percentual.toFixed(2)}%
                      </p>

                      <p
                        className={
                          comparacao.diferenca > 0
                          ? "preco-aumentou"
                          : comparacao.diferenca < 0
                          ? "preco-diminuiu"
                          : "preco-igual"
                        }
                      > 
                        {comparacao.diferenca > 0 
                          ? "O produto ficou mais caro."
                          : comparacao.diferenca < 0
                          ? "O produto ficou mais barato."
                          : "O preço permaneceu igual."}
                      </p>
                </div>
                  );
              })()}
            </div>
                );
              })}
          </div>
          </>
        )}

        {pagina === "Configurações" && (
          <>
            <h2>Configurações</h2>
            <p> Aqui você poderá ajustar as configurações da sua conta.</p>
          </>
        )}

        {pagina === "Compras" && (
          
          <>
            <h2>Registrar Compras</h2>
            <p>Registre os produtos e os preços que você pagou.</p>
          
          <div className="produto-container">
            <h3>Dados da compra</h3>

            <div className="produto-form">
              <select
                value={produtoSelecionado}
                onChange={(e) => setProdutoSelecionado(e.target.value)}
              >
                <option value="">Selecione um produto</option>

                {produtos.map((produto, index) => (
                  <option key={index} value={index}>
                    {produto.nome} - {produto.marca}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Preço pago (R$)"
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
              />

              <input
                type="text"
                placeholder="Nome do supermercado"
                value={loja}
                onChange={(e) => setLoja(e.target.value)}
              />

              <input
                type="date"
                value={dataCompra}
                onChange={(e) => setDataCompra(e.target.value)}
              />

              <button onClick={registrarCompra}>
                {indiceCompraEditando !== null 
                ? "Salvar Alterações" 
                : "Registrar Compra"}
              </button>
            </div>
          </div>

              <div className="lista-produtos">
               <h3>Compras registradas</h3>
                {compras.map((compra, index) => (
                  <div className="produto-item" key={index}>

                    <h4>{compra.produto}</h4>
                    <p>Marca: {compra.marca}</p>
                    <p>Quantidade: {compra.quantidade}</p>
                    <p>Preço pago: R$ {compra.preco.toFixed(2)}</p>
                    <p>Loja: {compra.loja}</p>
                    <p>Data da compra: {compra.data}</p>
                  </div>
                ))}

              </div>
        </>
      )}
            </section>
          </main>
        </div>
  )
}

export default App
