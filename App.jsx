import { useState, useEffect } from "react";

export default function App() {
  // --- ESTADOS DE AUTENTICAÇÃO E SISTEMA ---
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [logado, setLogado] = useState(false);
  const [modoTecnico, setModoTecnico] = useState(false);
  const [erro, setErro] = useState("");
  const [aba, setAba] = useState("caixa");
  const [diaAberto, setDiaAberto] = useState(() => localStorage.getItem("diaAberto") === "true");

  // --- ESTADOS DE CLIENTES ---
  const [clientes, setClientes] = useState(() => {
    const salvos = localStorage.getItem("clientes");
    return salvos ? JSON.parse(salvos) : [
      { codigo: "551", nome: "Francisco Lopes", apelido: "Chico da Pitomba", telefone: "(88) 9 99244-5588", endereco: "Sitio Bodega", referencia: "Perto do posto", latitude: "", longitude: "" }
    ];
  });
  const [nomeCliente, setNomeCliente] = useState("");
  const [apelidoCliente, setApelidoCliente] = useState("");
  const [telefoneCliente, setTelefoneCliente] = useState("");
  const [enderecoCliente, setEnderecoCliente] = useState("");
  const [referenciaCliente, setReferenciaCliente] = useState("");
  const [latitudeCliente, setLatitudeCliente] = useState("");
  const [longitudeCliente, setLongitudeCliente] = useState("");
  const [buscaBanco, setBuscaBanco] = useState("");
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [ordem, setOrdem] = useState("nome");

  // --- ESTADOS DE VENDAS E PEDIDOS ---
  const [buscaCliente, setBuscaCliente] = useState("");
  const [clienteObjeto, setClienteObjeto] = useState(null);
  const [produto, setProduto] = useState("");
  const [valor, setValor] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [itens, setItens] = useState([]);
  const [pagamento, setPagamento] = useState("");
  const [pedidos, setPedidos] = useState(() => {
    const salvos = localStorage.getItem("pedidos");
    return salvos ? JSON.parse(salvos) : [];
  });
  const [modalF2Aberta, setModalF2Aberta] = useState(false);

  // --- ESTADOS DE LICENÇA (TÉCNICO) ---
  const [dataInicial, setDataInicial] = useState(() => localStorage.getItem("dataInicial") || "2026-05-15");
  const [chaveDigitada, setChaveDigitada] = useState("");
  const [chavesValidas, setChavesValidas] = useState(() => {
    const salvas = localStorage.getItem("chavesValidas");
    return salvas ? JSON.parse(salvas) : ["A1B2-C3D4-E5F6", "K9J8-H7G6-F5E4", "X1Y2-Z3W4-V5U6", "99AA-88BB-77CC"];
  });

  // --- PERSISTÊNCIA (LOCALSTORAGE) ---
  useEffect(() => {
    localStorage.setItem("clientes", JSON.stringify(clientes));
    localStorage.setItem("pedidos", JSON.stringify(pedidos));
    localStorage.setItem("diaAberto", diaAberto);
    localStorage.setItem("dataInicial", dataInicial);
    localStorage.setItem("chavesValidas", JSON.stringify(chavesValidas));
  }, [clientes, pedidos, diaAberto, dataInicial, chavesValidas]);

  // --- CÁLCULOS DE LICENÇA ---
  const getDataFinal = () => {
    const data = new Date(dataInicial + "T00:00:00");
    data.setDate(data.getDate() + 31);
    return data;
  };
  const diasRestantes = Math.ceil((getDataFinal().getTime() - new Date().setHours(0,0,0,0)) / (1000 * 60 * 60 * 24));
  const sistemaExpirado = diasRestantes <= 0;

  // --- FUNÇÕES DE NEGÓCIO ---
  function adicionarItem() {
    if (!produto || !valor || !quantidade) return;
    setItens([...itens, { id: Date.now(), produto, valor: Number(valor), quantidade: Number(quantidade), total: Number(valor) * Number(quantidade) }]);
    setProduto(""); setValor(""); setQuantidade("");
  }

  function removerItem(id) {
    setItens(itens.filter(i => i.id !== id));
  }

  function atualizarStatusPedido(id, novoStatus) {
    setPedidos(pedidos.map(p => p.id === id ? { ...p, status: novoStatus } : p));
  }

  function excluirCliente(codigo) {
    if (confirm("Excluir cliente definitivamente?")) {
      setClientes(clientes.filter(c => c.codigo !== codigo));
      setClienteSelecionado(null);
    }
  }

  function cadastrarCliente() {
    if (!nomeCliente || !apelidoCliente || !telefoneCliente) { alert("Preencha Nome, Apelido e Telefone."); return; }
    const novo = {
      codigo: Math.floor(100 + Math.random() * 900).toString(),
      nome: nomeCliente, apelido: apelidoCliente, telefone: telefoneCliente,
      endereco: enderecoCliente, referencia: referenciaCliente,
      latitude: latitudeCliente, longitude: longitudeCliente
    };
    setClientes([...clientes, novo]);
    alert("Cliente Cadastrado!");
    setNomeCliente(""); setApelidoCliente(""); setTelefoneCliente(""); setEnderecoCliente("");
    setReferenciaCliente(""); setLatitudeCliente(""); setLongitudeCliente("");
  }

  function finalizarVenda(tipo) {
    if (itens.length === 0 || !pagamento) { alert("Adicione itens e forma de pagamento."); return; }
    const novoPedido = {
      id: Date.now(),
      cliente: clienteObjeto ? clienteObjeto.nome : (buscaCliente || "BALCÃO"),
      apelido: clienteObjeto ? clienteObjeto.apelido : "BALCÃO",
      itens,
      total: itens.reduce((acc, i) => acc + i.total, 0),
      pagamento,
      tipo,
      data: new Date().toLocaleString(),
      status: "EM ROTA DE ENTREGA"
    };
    setPedidos([novoPedido, ...pedidos]);
    setItens([]); setPagamento(""); setBuscaCliente(""); setClienteObjeto(null);
    setAba("pedidos");
  }

  function entrar() {
    if (usuario === "admin" && senha === "2022") { setLogado(true); setModoTecnico(false); setErro(""); }
    else if (usuario === "Vasco" && senha === "8690") { setLogado(true); setModoTecnico(true); setErro(""); }
    else { setErro("Credenciais Inválidas."); }
  }

  function sair() { setLogado(false); setModoTecnico(false); setAba("caixa"); }

  function aplicarChave() {
    if (chavesValidas.includes(chaveDigitada)) {
      setDataInicial(new Date().toISOString().split('T')[0]);
      alert("LICENÇA ATUALIZADA COM SUCESSO!");
      setChaveDigitada("");
    } else { 
      alert("CHAVE INVÁLIDA! Verifique e tente novamente."); 
    }
  }

  // --- RENDERIZAÇÃO ---
  if (logado && sistemaExpirado && !modoTecnico) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 text-center">
        <div className="bg-[#111827] border-2 border-red-600 p-10 rounded-3xl w-full max-w-md shadow-2xl">
          <h1 className="text-4xl font-bold text-red-500 mb-6">SISTEMA BLOQUEADO</h1>
          <p className="text-white mb-8">Sua licença expirou. Para realizar o pagamento e liberar o acesso, entre em contato com o suporte técnico.</p>
          <button onClick={sair} className="w-full bg-red-600 py-3 rounded-2xl font-bold text-white">SAIR</button>
        </div>
      </div>
    );
  }

  if (!logado) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <div className="bg-[#111827] border border-blue-900 p-10 rounded-3xl w-full max-w-md shadow-2xl">
          <h1 className="text-4xl font-bold text-blue-400 text-center uppercase tracking-widest">ZAPTGO</h1>
          <div className="mt-8 space-y-4">
            <input type="text" placeholder="Usuário" value={usuario} onChange={(e) => setUsuario(e.target.value)} className="w-full bg-[#1e293b] border border-blue-800 rounded-2xl px-4 py-3 text-white outline-none" />
            <input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full bg-[#1e293b] border border-blue-800 rounded-2xl px-4 py-3 text-white outline-none" />
            {erro && <p className="text-red-400 text-sm text-center">{erro}</p>}
            <button onClick={entrar} className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-2xl font-bold text-white transition-all">ENTRAR NO SISTEMA</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white pb-32">
      {/* TOPO FIXO */}
      <div className="bg-[#111827] border-b border-blue-900 p-4 flex justify-between items-center sticky top-0 z-40">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">ZAPTGO</h1>
          <p className="text-[10px] text-gray-500">SISTEMA COMERCIAL RURAL</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Licença: {getDataFinal().toLocaleDateString()}</p>
          <p className={`text-sm font-bold ${sistemaExpirado ? "text-red-500" : "text-green-500"}`}>{diasRestantes} dias restantes</p>
        </div>
      </div>
      {diasRestantes <= 5 && diasRestantes > 0 && (
        <div className="bg-yellow-500 text-black p-3 text-center font-bold animate-bounce mx-4 mt-4 rounded-xl shadow-lg">
          ⚠️ ATENÇÃO: Sua licença vence em {diasRestantes} {diasRestantes === 1 ? 'dia' : 'dias'}. 
          Contate o suporte para renovar!
        </div>
      )}

      <div className="p-4 max-w-6xl mx-auto">
        {aba === "caixa" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
              <h2 className="text-xl font-bold mb-4 text-blue-300">CAIXA DO DIA</h2>
              <p className="mb-4">Status: <span className={diaAberto ? "text-green-400 font-bold" : "text-red-400 font-bold"}>{diaAberto ? "ABERTO" : "FECHADO"}</span></p>
              <div className="flex gap-4">
                <button onClick={() => setDiaAberto(true)} className="flex-1 bg-green-600 py-3 rounded-xl font-bold">ABRIR</button>
                <button onClick={() => setDiaAberto(false)} className="flex-1 bg-red-600 py-3 rounded-xl font-bold">FECHAR</button>
              </div>
            </div>
            <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
              <h2 className="text-xl font-bold mb-4 text-yellow-500">RESUMO</h2>
              <p>Vendas Hoje: {pedidos.length}</p>
              <p className="text-2xl font-bold text-green-400 mt-2">R$ {pedidos.reduce((a,b)=>a+b.total, 0).toFixed(2)}</p>
            </div>
          </div>
        )}

        {aba === "pedidos" && (
          <div className="space-y-6">
            <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button onClick={() => setAba("vendas")} className="bg-blue-600 py-6 rounded-2xl font-bold text-xl hover:scale-95 transition-transform">NOVA VENDA</button>
                <button onClick={() => setAba("cadastro")} className="bg-green-700 py-6 rounded-2xl font-bold text-xl hover:scale-95 transition-transform">CADASTRAR CLIENTE</button>
                <button onClick={() => setAba("clientes")} className="bg-yellow-600 py-6 rounded-2xl font-bold text-xl hover:scale-95 transition-transform">BANCO DE DADOS</button>
              </div>
            </div>

            <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
              <h2 className="text-xl font-bold text-blue-400 mb-4">HISTÓRICO E STATUS DE ENTREGA</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-gray-500 text-xs border-b border-blue-900">
                    <tr>
                      <th className="pb-3">CLIENTE / APELIDO</th>
                      <th className="pb-3">TOTAL</th>
                      <th className="pb-3">STATUS</th>
                      <th className="pb-3 text-right">AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-900/30">
                    {pedidos.map(p => (
                      <tr key={p.id} className="hover:bg-blue-900/10">
                        <td className="py-4">
                          <p className="font-bold">{p.cliente}</p>
                          <p className="text-xs text-blue-400 italic">{p.apelido}</p>
                        </td>
                        <td className="font-bold text-green-400">R$ {p.total.toFixed(2)}</td>
                        <td>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            p.status === "ENTREGUE" ? "bg-green-900 text-green-300" :
                            p.status === "CANCELADO" ? "bg-red-900 text-red-300" :
                            p.status === "DEVOLUÇÃO" ? "bg-orange-900 text-orange-300" : "bg-blue-900 text-blue-300"
                          }`}>{p.status}</span>
                        </td>
                        <td className="text-right">
                          <select 
                            onChange={(e) => atualizarStatusPedido(p.id, e.target.value)}
                            className="bg-[#1e293b] border border-blue-800 rounded-lg text-xs p-1 outline-none"
                            value={p.status}
                          >
                            <option value="EM ROTA DE ENTREGA">EM ROTA</option>
                            <option value="ENTREGUE">ENTREGUE</option>
                            <option value="DEVOLUÇÃO">DEVOLUÇÃO</option>
                            <option value="CANCELADO">CANCELADO</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {aba === "vendas" && (
          <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6 space-y-6">
            <h2 className="text-xl font-bold text-blue-400">TELA DE VENDA</h2>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Nome, Apelido ou Código... [F2 PARA LISTA]" 
                className="w-full bg-[#1e293b] border-2 border-blue-800 rounded-2xl px-4 py-4 outline-none focus:border-blue-500"
                value={buscaCliente}
                onKeyDown={(e) => e.key === "F2" && setModalF2Aberta(true)}
                onChange={(e) => setBuscaCliente(e.target.value)}
              />
            </div>

            <div className="grid md:grid-cols-4 gap-4 bg-[#0f172a] p-4 rounded-2xl border border-blue-900">
              <input type="text" placeholder="Produto" value={produto} onChange={(e)=>setProduto(e.target.value)} className="bg-[#1e293b] p-3 rounded-xl outline-none" />
              <input type="number" placeholder="Preço" value={valor} onChange={(e)=>setValor(e.target.value)} className="bg-[#1e293b] p-3 rounded-xl outline-none" />
              <input type="number" placeholder="Qtd" value={quantidade} onChange={(e)=>setQuantidade(e.target.value)} className="bg-[#1e293b] p-3 rounded-xl outline-none" />
              <button onClick={adicionarItem} className="bg-blue-600 font-bold rounded-xl">ADICIONAR</button>
            </div>

            <div className="space-y-2">
              {itens.map(i => (
                <div key={i.id} className="flex justify-between items-center bg-[#1e293b] p-4 rounded-xl border border-blue-800/50">
                  <span>{i.produto} (x{i.quantidade})</span>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-green-400">R$ {i.total.toFixed(2)}</span>
                    <button onClick={()=>removerItem(i.id)} className="text-red-500 font-bold">X</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              {["PIX", "DINHEIRO", "CARTÃO", "PENDENTE"].map(m => (
                <button key={m} onClick={()=>setPagamento(m)} className={`flex-1 py-3 rounded-xl font-bold text-xs ${pagamento === m ? "bg-blue-600 border-2 border-white" : "bg-gray-800"}`}>{m}</button>
              ))}
            </div>

            <div className="bg-blue-900/30 p-6 rounded-2xl flex justify-between items-center">
              <span className="text-xl">TOTAL:</span>
              <span className="text-4xl font-bold text-green-400">R$ {itens.reduce((a,b)=>a+b.total,0).toFixed(2)}</span>
            </div>

            <div className="flex gap-4">
              <button onClick={()=>finalizarVenda("VENDA")} className="flex-1 bg-green-600 py-4 rounded-2xl font-bold text-xl">FINALIZAR E ENVIAR</button>
              <button onClick={()=>setAba("pedidos")} className="bg-red-600 px-10 rounded-2xl font-bold">VOLTAR</button>
            </div>
          </div>
        )}

        {aba === "cadastro" && (
          <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
            <h2 className="text-xl font-bold text-green-400 mb-6">CADASTRO DE NOVO CLIENTE</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <input type="text" placeholder="Nome Completo *" value={nomeCliente} onChange={(e)=>setNomeCliente(e.target.value)} className="bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
              <input type="text" placeholder="Apelido *" value={apelidoCliente} onChange={(e)=>setApelidoCliente(e.target.value)} className="bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
              <input type="text" placeholder="Telefone *" value={telefoneCliente} onChange={(e)=>setTelefoneCliente(e.target.value)} className="bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
              <input type="text" placeholder="Endereço Completo" value={enderecoCliente} onChange={(e)=>setEnderecoCliente(e.target.value)} className="bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
              <input type="text" placeholder="Referência" value={referenciaCliente} onChange={(e)=>setReferenciaCliente(e.target.value)} className="bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
              <div className="flex gap-2">
                <input type="text" placeholder="Lat" value={latitudeCliente} onChange={(e)=>setLatitudeCliente(e.target.value)} className="flex-1 bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
                <input type="text" placeholder="Long" value={longitudeCliente} onChange={(e)=>setLongitudeCliente(e.target.value)} className="flex-1 bg-[#1e293b] border border-blue-800 p-4 rounded-2xl outline-none" />
              </div>
            </div>
            <button onClick={cadastrarCliente} className="w-full bg-green-600 py-4 rounded-2xl font-bold mt-8">SALVAR NO BANCO DE DADOS</button>
          </div>
        )}

        {aba === "clientes" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
              <h2 className="text-xl font-bold text-yellow-500 mb-4">LISTA DE CLIENTES</h2>
              <input type="text" placeholder="Pesquisar..." value={buscaBanco} onChange={(e)=>setBuscaBanco(e.target.value)} className="w-full bg-[#1e293b] border border-blue-800 p-3 rounded-xl mb-4" />
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {clientes.filter(c => c.nome.toLowerCase().includes(buscaBanco.toLowerCase()) || c.apelido.toLowerCase().includes(buscaBanco.toLowerCase())).map(c => (
                  <div key={c.codigo} onClick={()=>setClienteSelecionado(c)} className="bg-[#1e293b] p-4 rounded-xl cursor-pointer hover:bg-blue-900 transition-all">
                    <p className="font-bold">{c.nome}</p>
                    <p className="text-xs text-gray-400">{c.apelido} - {c.telefone}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6">
              <h2 className="text-xl font-bold text-blue-400 mb-4">DETALHES DO CLIENTE</h2>
              {clienteSelecionado ? (
                <div className="space-y-4">
                  <p><span className="text-gray-400 text-xs block">NOME:</span> <strong>{clienteSelecionado.nome}</strong></p>
                  <p><span className="text-gray-400 text-xs block">APELIDO:</span> <strong>{clienteSelecionado.apelido}</strong></p>
                  <p><span className="text-gray-400 text-xs block">ENDEREÇO:</span> {clienteSelecionado.endereco}</p>
                  <p><span className="text-gray-400 text-xs block">TEL:</span> {clienteSelecionado.telefone}</p>
                  <button onClick={()=>excluirCliente(clienteSelecionado.codigo)} className="bg-red-600 px-6 py-2 rounded-xl font-bold mt-4">EXCLUIR</button>
                </div>
              ) : <p className="text-gray-500">Selecione um cliente ao lado.</p>}
            </div>
          </div>
        )}

        {aba === "tecnico" && modoTecnico && (
          <div className="bg-[#111827] border border-blue-900 rounded-3xl p-6 max-w-md mx-auto space-y-6">
            <h2 className="text-xl font-bold text-blue-400">CONFIGURAÇÃO TÉCNICA</h2>
            <div>
              <label className="text-xs text-gray-400">Data Base da Licença:</label>
              <input type="date" value={dataInicial} onChange={(e)=>setDataInicial(e.target.value)} className="w-full bg-[#1e293b] border border-blue-800 p-3 rounded-xl mt-1 outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Inserir Nova Chave:</label>
              <input type="text" placeholder="XXXX-XXXX-XXXX" value={chaveDigitada} onChange={(e)=>setChaveDigitada(e.target.value.toUpperCase())} className="w-full bg-[#1e293b] border border-blue-800 p-3 rounded-xl mt-1 outline-none font-mono text-center" />
            </div>
            <button onClick={aplicarChave} className="w-full bg-blue-600 py-4 rounded-2xl font-bold">VALIDAR CHAVE</button>
          </div>
        )}
      </div>

      {/* MODAL F2 (LISTA ALFABÉTICA) */}
      {modalF2Aberta && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-[100]">
          <div className="bg-[#111827] border border-blue-900 rounded-[40px] w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-8 bg-[#151f32] border-b border-blue-900 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-blue-400">LISTA GERAL (A-Z)</h2>
              <button onClick={()=>setModalF2Aberta(false)} className="bg-red-600/20 text-red-500 px-4 py-2 rounded-full font-bold">FECHAR [ESC]</button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {[...clientes].sort((a,b)=>a.nome.localeCompare(b.nome)).map(c => (
                <div 
                  key={c.codigo} 
                  onClick={()=>{ setBuscaCliente(c.nome); setClienteObjeto(c); setModalF2Aberta(false); }}
                  className="bg-[#1e293b] p-5 rounded-3xl border border-blue-800 hover:border-blue-400 cursor-pointer transition-all flex justify-between items-center group"
                >
                  <div>
                    <p className="font-bold text-xl group-hover:text-blue-300">{c.nome}</p>
                    <p className="text-sm text-gray-400 italic">{c.apelido} • {c.telefone}</p>
                  </div>
                  <span className="text-xs font-mono bg-blue-900 px-3 py-1 rounded-full">CÓD: {c.codigo}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MENU INFERIOR */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#111827] border-t border-blue-900 p-4 z-40">
        <div className={`grid gap-4 max-w-6xl mx-auto ${modoTecnico ? "grid-cols-5" : "grid-cols-4"}`}>
          <button onClick={()=>setAba("caixa")} className={`py-4 rounded-2xl font-bold text-xs ${aba === "caixa" ? "bg-blue-600" : "bg-[#1e293b]"}`}>CAIXA</button>
          <button onClick={()=>setAba("pedidos")} className={`py-4 rounded-2xl font-bold text-xs ${["pedidos","vendas","cadastro","clientes"].includes(aba) ? "bg-blue-600" : "bg-[#1e293b]"}`}>PEDIDOS</button>
          <button onClick={()=>setAba("relatorios")} className={`py-4 rounded-2xl font-bold text-xs ${aba === "relatorios" ? "bg-blue-600" : "bg-[#1e293b]"}`}>RELATÓRIOS</button>
          {modoTecnico && <button onClick={()=>setAba("tecnico")} className={`py-4 rounded-2xl font-bold text-xs ${aba === "tecnico" ? "bg-blue-600" : "bg-[#1e293b]"}`}>TÉCNICO</button>}
          <button onClick={sair} className="py-4 rounded-2xl font-bold bg-red-600 text-xs">SAIR</button>
        </div>
      </div>
    </div>
  );
}