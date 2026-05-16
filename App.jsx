// ================================================================================
// SISTEMA ERP ZAPTGO - VERSÃO V6 (ENTERPRISE DESKTOP - HIGH STABILITY)
// ARQUITETURA: SENIOR FRONTEND ARCHITECTURE & DATA AUDIT ENGINE
// AMBIENTE: DESKTOP DEPLOYMENT (C:\Program Files\ZAPTGO)
// ATUALIZAÇÃO: 16/05/2026 - STATUS COLOR-CODING & AUDIT STABILITY FIX
// ================================================================================

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";

// --- UTILITÁRIOS CORE (GPS, CLIPBOARD, DRM E PARSING) ---

/**
 * Converte Coordenadas DMS para Graus Decimais (DD).
 */
const parseDMSToDD = (input) => {
  if (!input) return "";
  const regex = /(\d+)[°\s]+(\d+)['′\s]+([\d.]+)[″"\s]+([NSEWnsew])/g;
  const matches = [...input.matchAll(regex)];
  if (matches.length === 0) return input;
  const calcular = (d, m, s, dir) => {
    let dd = Number(d) + Number(m) / 60 + Number(s) / 3600;// ================================================================================
// SISTEMA ERP ZAPTGO - VERSÃO V6 (ENTERPRISE DESKTOP - HIGH STABILITY)
// ARQUITETURA: SENIOR FRONTEND ARCHITECTURE & DATA AUDIT ENGINE
// AMBIENTE: DESKTOP DEPLOYMENT (C:\Program Files\ZAPTGO)
// ATUALIZAÇÃO: 16/05/2026 - STATUS COLOR-CODING & AUDIT STABILITY FIX
// ================================================================================

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";

// --- UTILITÁRIOS CORE (GPS, CLIPBOARD, DRM E PARSING) ---

/**
 * Converte Coordenadas DMS para Graus Decimais (DD).
 */
const parseDMSToDD = (input) => {
  if (!input) return "";
  const regex = /(\d+)[°\s]+(\d+)['′\s]+([\d.]+)[″"\s]+([NSEWnsew])/g;
  const matches = [...input.matchAll(regex)];
  if (matches.length === 0) return input;
  const calcular = (d, m, s, dir) => {
    let dd = Number(d) + Number(m) / 60 + Number(s) / 3600;
    if (dir.toUpperCase() === "S" || dir.toUpperCase() === "W") dd *= -1;
    return dd.toFixed(6);
  };
  const resultados = matches.map((m) => calcular(m[1], m[2], m[3], m[4]));
  return resultados.join(", ");
};

/**
 * Cópia binária de imagem para o Clipboard (Blob Transfer).
 * Resolve permissões de segurança para permitir o "Ctrl+V" no WhatsApp.
 */
const copiarImagemBinaria = async (base64String) => {
  if (!base64String) return;
  try {
    const resposta = await fetch(base64String);
    const blob = await resposta.blob();
    const item = new ClipboardItem({ [blob.type]: blob });
    await navigator.clipboard.write([item]);
    alert("✅ Imagem Copiada! Pronta para colar (Ctrl+V) no WhatsApp.");
  } catch (err) {
    alert("⚠️ Erro de permissão ao copiar imagem.");
  }
};

// --- COMPONENTES DE INTERFACE (DESIGN SYSTEM ZAPTGO) ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-[#111827]/95 border border-blue-900/50 rounded-3xl p-6 shadow-2xl backdrop-blur-md ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", disabled = false }) => {
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-lg",
    secondary: "bg-gray-800 hover:bg-gray-700 text-white",
    success: "bg-green-600 hover:bg-green-700 text-white shadow-lg",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-lg",
    ghost: "bg-transparent border border-blue-800 text-blue-400 hover:bg-blue-900/20",
    purple: "bg-purple-700 hover:bg-purple-800 text-white shadow-lg",
    warning: "bg-amber-600 hover:bg-amber-700 text-white shadow-lg",
  };
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`px-4 py-3 rounded-2xl font-bold transition-all duration-200 active:scale-95 disabled:opacity-40 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="flex flex-col gap-1 w-full text-left">
    {label && <label className="text-[10px] text-gray-400 ml-2 font-black uppercase tracking-widest">{label}</label>}
    <input
      {...props}
      className="w-full bg-[#0f172a] border border-blue-900/50 rounded-2xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-colors font-medium placeholder:text-gray-600"
    />
  </div>
);

// --- COMPONENTE PRINCIPAL (CORE) ---

export default function App() {
  // ==============================================================================
  // 🔑 ESTADOS DE SEGURANÇA, LICENÇA E DISPOSITIVO
  // ==============================================================================
  const [logado, setLogado] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [modoTecnico, setModoTecnico] = useState(false);
  const [lockStatus, setLockStatus] = useState({ active: false, reason: "" });

  const [dataAtivacao, setDataAtivacao] = useState(() => localStorage.getItem("z_lic_start") || "2026-05-15");
  const [licencaDuracao, setLicencaDuracao] = useState(() => Number(localStorage.getItem("z_lic_days")) || 30);
  const [isDemo, setIsDemo] = useState(() => localStorage.getItem("z_is_demo") === "true");
  const chavesValidas = ["1B2-C3D4-E5F6", "K9J8-H7G6-F5E4", "X1Y2-Z3W4-V5U6", "99AA-88BB-77CC"];

  const [idSuffix, setIdSuffix] = useState(() => localStorage.getItem("z_id_suffix") || Math.random().toString(36).substr(2, 6).toUpperCase());
  const idSistema = useMemo(() => `ID-${idSuffix}`, [idSuffix]);

  const [cliquesLogo, setCliquesLogo] = useState(0);
  const [mostrarEasterEgg, setMostrarEasterEgg] = useState(false);
  const [areaTecnicaLiberada, setAreaTecnicaLiberada] = useState(false);
  const [senhaTecnica, setSenhaTecnica] = useState("");
  const [keyDigitada, setKeyDigitada] = useState("");

  // ==============================================================================
  // 📦 REPOSITÓRIOS E ESTADOS OPERACIONAIS
  // ==============================================================================
  const [aba, setAba] = useState("caixa");
  const [diaAberto, setDiaAberto] = useState(() => localStorage.getItem("z_day_state") === "true");
  const [clientes, setClientes] = useState(() => JSON.parse(localStorage.getItem("z_db_cli") || "[]"));
  const [pedidos, setPedidos] = useState(() => JSON.parse(localStorage.getItem("z_db_ped") || "[]"));
  const [historicoVendas, setHistoricoVendas] = useState(() => JSON.parse(localStorage.getItem("z_db_hist") || "[]"));
  const [relatoriosSalvos, setRelatoriosSalvos] = useState(() => JSON.parse(localStorage.getItem("z_db_reports") || "[]"));

  const [whatsappDono, setWhatsappDono] = useState(() => localStorage.getItem("z_cfg_wa_loja") || "");
  const [whatsappEntregador, setWhatsappEntregador] = useState(() => localStorage.getItem("z_cfg_wa_mot") || "");

  const [formCliente, setFormCliente] = useState({
    nome: "", apelido: "", telefone: "", endereco: "", referencia: "", coordenadas: "", foto1: "", foto2: ""
  });

  const [buscaVenda, setBuscaVenda] = useState("");
  const [clienteVenda, setClienteVenda] = useState(null);
  const [itensVenda, setItensVenda] = useState([]);
  const [vendaInput, setVendaInput] = useState({ produto: "", valor: "", qtd: "" });
  const [formaPagamento, setFormaPagamento] = useState("");
  const [buscaBanco, setBuscaBanco] = useState("");
  const [ordemRecente, setOrdemRecente] = useState(false);
  
  const [showF2Modal, setShowF2Modal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Estados de Auditoria (Estabilizados)
  const [filtrosRelatorio, setFiltrosRelatorio] = useState({ inicio: "", fim: "" });
  const [resultadoRelatorio, setResultadoRelatorio] = useState(null);

  // ==============================================================================
  // 🛡️ MIDDLEWARE DE SEGURANÇA E PROTEÇÃO
  // ==============================================================================

  const checarLicenciamento = useCallback(() => {
    if (modoTecnico) return { active: false, days: 99 };
    const agora = new Date();
    const dataInicio = new Date(dataAtivacao);
    const dataExpira = new Date(dataInicio);
    dataExpira.setDate(dataExpira.getDate() + licencaDuracao);
    const diffMs = dataExpira - agora;
    const diasRestantes = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    const lastCheck = Number(localStorage.getItem("z_integrity_ts") || 0);
    if (agora.getTime() < lastCheck) {
      setLockStatus({ active: true, reason: "VIOLAÇÃO DE INTEGRIDADE: RELÓGIO ADULTERADO." });
      return { active: true, days: 0 };
    }
    localStorage.setItem("z_integrity_ts", agora.getTime().toString());

    if (agora > dataExpira) {
      setLockStatus({ active: true, reason: "LICENÇA EXPIRADA. POR FAVOR, ENTRE EM CONTATO COM O SUPORTE TÉCNICO." });
      return { active: true, days: 0 };
    }
    return { active: false, days: diasRestantes };
  }, [dataAtivacao, licencaDuracao, modoTecnico]);

  useEffect(() => {
    checarLicenciamento();
    const timer = setInterval(checarLicenciamento, 60000);
    return () => clearInterval(timer);
  }, [checarLicenciamento]);

  useEffect(() => {
    localStorage.setItem("z_db_cli", JSON.stringify(clientes));
    localStorage.setItem("z_db_ped", JSON.stringify(pedidos));
    localStorage.setItem("z_db_hist", JSON.stringify(historicoVendas));
    localStorage.setItem("z_db_reports", JSON.stringify(relatoriosSalvos));
    localStorage.setItem("z_day_state", diaAberto);
    localStorage.setItem("z_cfg_wa_loja", whatsappDono);
    localStorage.setItem("z_cfg_wa_mot", whatsappEntregador);
    localStorage.setItem("z_lic_start", dataAtivacao);
    localStorage.setItem("z_lic_days", licencaDuracao);
    localStorage.setItem("z_is_demo", isDemo);
    localStorage.setItem("z_id_suffix", idSuffix);
  }, [clientes, pedidos, historicoVendas, relatoriosSalvos, diaAberto, whatsappDono, whatsappEntregador, dataAtivacao, licencaDuracao, isDemo, idSuffix]);

  // ==============================================================================
  // ⌨️ SISTEMA DE ATALHOS E EVENTOS GLOBAIS
  // ==============================================================================

  useEffect(() => {
    const handleGlobalKeys = (e) => {
      if (e.key === "F2" && logado) {
        e.preventDefault();
        setShowF2Modal(true);
      }
      if (mostrarEasterEgg || showF2Modal) {
        if (e.key === "Escape" || e.type === "click") {
          setMostrarEasterEgg(false);
          setShowF2Modal(false);
          setCliquesLogo(0);
        }
      }
    };
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [logado, mostrarEasterEgg, showF2Modal]);

  const executarBackupTotal = () => {
    const backupData = {
      timestamp: new Date().toLocaleString(),
      clientes,
      historicoVendas,
      config: { whatsappDono, whatsappEntregador, dataAtivacao, licencaDuracao, idSuffix }
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData));
    const downloadNode = document.createElement('a');
    downloadNode.setAttribute("href", dataStr);
    downloadNode.setAttribute("download", `ZAPTGO_BACKUP_${new Date().getTime()}.json`);
    document.body.appendChild(downloadNode);
    downloadNode.click();
    downloadNode.remove();
    alert("✅ BACKUP LOCAL CONCLUÍDO COM SUCESSO!");
  };

  // ==============================================================================
  // 🚀 LÓGICA DE NEGÓCIO E COMPORTAMENTO DE STATUS
  // ==============================================================================

  // Mapeamento de cores para os badges de status
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "EM ROTA DE ENTREGA":
        return "bg-blue-600 text-white shadow-blue-900/40";
      case "ENTREGUE":
        return "bg-green-600 text-white shadow-green-900/40";
      case "CANCELADO":
        return "bg-red-600 text-white shadow-red-900/40";
      default:
        return "bg-slate-700 text-white";
    }
  };

  const databaseClientes = useMemo(() => {
    let filtrados = (clientes || []).filter(c => 
      c.nome.toLowerCase().includes(buscaBanco.toLowerCase()) || 
      c.apelido.toLowerCase().includes(buscaBanco.toLowerCase())
    );
    return ordemRecente ? [...filtrados].sort((a, b) => b.id - a.id) : [...filtrados].sort((a, b) => a.nome.localeCompare(b.nome));
  }, [clientes, buscaBanco, ordemRecente]);

  const sugestoesVenda = useMemo(() => {
    if (buscaVenda.length < 1 || clienteVenda) return [];
    return (clientes || []).filter(c => 
      c.nome.toLowerCase().includes(buscaVenda.toLowerCase()) || 
      c.apelido.toLowerCase().includes(buscaVenda.toLowerCase())
    ).slice(0, 5);
  }, [clientes, buscaVenda, clienteVenda]);

  const handleLogin = () => {
    if (usuario === "Vasco" && senha === "8690") {
      setLogado(true); setModoTecnico(true);
    } else if (usuario === "admin" && senha === "2022") {
      const status = checarLicenciamento();
      if (!status.active) {
        setLogado(true); setModoTecnico(false);
      }
    } else {
      alert("Credenciais inválidas.");
    }
  };

  const logout = () => {
    setLogado(false); setModoTecnico(false); setAreaTecnicaLiberada(false);
    setSenhaTecnica(""); setUsuario(""); setSenha("");
  };

  const dispararLogisticaWA = (pedido) => {
    const c = clientes.find((cli) => cli.nome === pedido.cliente) || {};
    const dd = parseDMSToDD(c.coordenadas);
    const idS = pedido.id.toString().slice(-6);
    const telStore = whatsappDono.replace(/\D/g, "");
    const urlMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dd.replace(/\s/g, ""))}`;
    const waLinkOK = `https://api.whatsapp.com/send?phone=${telStore}&text=${encodeURIComponent(`CONFIRMAR_ENTREGUE_${idS}`)}`;
    const waLinkFAIL = `https://api.whatsapp.com/send?phone=${telStore}&text=${encodeURIComponent(`CANCELAR_RETORNO_${idS}`)}`;

    const mensagem = 
`📍 *ROTA DE ENTREGA ZAPTGO*
📦 *Pedido:* #${idS}
👤 *Cliente:* ${pedido.cliente}
🏠 *Endereço:* ${c.endereco || "N/A"}
💳 *Pagamento:* ${pedido.pagamento}
💰 *Total:* R$ ${pedido.total.toFixed(2)}

🗺️ *Link da Localização:*
${urlMaps}

---
Ações do Entregador (Clique para enviar):
👉 ✅ [Confirmar Entrega](${waLinkOK})
👉 ❌ [Informar Retorno/Erro](${waLinkFAIL})
---`;

    window.open(`https://api.whatsapp.com/send?phone=${whatsappEntregador.replace(/\D/g, "")}&text=${encodeURIComponent(mensagem)}`, "_blank");
  };

  // ==============================================================================
  // 📊 MOTOR DE AUDITORIA (ESTABILIZADO - CRASH PROOF)
  // ==============================================================================

  const executarAuditoria = () => {
    if (!filtrosRelatorio.inicio || !filtrosRelatorio.fim) {
      alert("Selecione o intervalo de datas."); return;
    }
    
    // Agregação segura de dados
    const vendasSessao = (historicoVendas || []).flatMap(sessao => sessao.pedidos || []);
    const filtrados = vendasSessao.filter(p => {
      const dataP = p.dataFormatada.split(',')[0].split('/').reverse().join('-');
      return dataP >= filtrosRelatorio.inicio && dataP <= filtrosRelatorio.fim;
    });

    const totalB = filtrados.reduce((acc, cur) => cur.status === "ENTREGUE" ? acc + cur.total : acc, 0);
    
    // Lista sumarizada de itens para o viewport
    const itensSumarizados = filtrados.reduce((acc, p) => {
        if(p.itens) {
            p.itens.forEach(i => {
                acc[i.produto] = (acc[i.produto] || 0) + Number(i.quantidade || 1);
            });
        }
        return acc;
    }, {});

    setResultadoRelatorio({
      qtd: filtrados.length,
      total: totalB,
      inicio: filtrosRelatorio.inicio,
      fim: filtrosRelatorio.fim,
      dataProcessamento: new Date().toLocaleString(),
      itens: itensSumarizados
    });
  };

  const enviarWhatsAppRelatorio = () => {
    if (!resultadoRelatorio) return;
    const msg = `📊 *AUDITORIA ZAPTGO*\n📅 Período: ${resultadoRelatorio.inicio} até ${resultadoRelatorio.fim}\n📦 Entregas Concluídas: ${resultadoRelatorio.qtd}\n💰 Faturamento Bruto: R$ ${resultadoRelatorio.total.toFixed(2)}\n⏰ Gerado em: ${resultadoRelatorio.dataProcessamento}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const salvarSnapshotRelatorio = () => {
    if (!resultadoRelatorio) return;
    setRelatoriosSalvos([resultadoRelatorio, ...relatoriosSalvos]);
    alert("✅ Relatório salvo no histórico local.");
  };

  // ==============================================================================
  // 🖼️ RENDERIZAÇÃO: SEGURANÇA E BYPASS
  // ==============================================================================

  // RECOVERY NODE - VASCO
  if (logado && modoTecnico) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200 p-6 md:p-10 selection:bg-purple-500 flex flex-col">
        <header className="max-w-5xl mx-auto flex justify-between items-center mb-10 border-b border-purple-900/30 pb-6 w-full">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center font-black shadow-lg">V</div>
             <div>
                <h1 className="text-xl font-black text-purple-400 uppercase tracking-tighter italic">Vasco Support Node</h1>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest italic opacity-50">Desktop Integration & Recovery</p>
             </div>
          </div>
          <Button variant="danger" onClick={logout} className="px-6 py-2 text-[10px] uppercase font-black italic">Sair do Recovery</Button>
        </header>

        <main className="max-w-5xl mx-auto space-y-8 flex-1 w-full overflow-y-auto pr-2 custom-scrollbar">
           <Card className="border-purple-600/30 bg-[#0f172a]/90">
              <h2 className="text-2xl font-black text-white italic mb-10 uppercase tracking-tighter">Terminal Suporte Master</h2>
              <div className="space-y-10">
                 <div className="p-8 bg-[#020617] rounded-3xl border border-blue-900/30 shadow-inner">
                    <p className="text-[10px] font-black text-blue-500 mb-6 uppercase tracking-widest">Sincronização de Mensageria</p>
                    <div className="grid md:grid-cols-2 gap-6">
                       <Input label="WhatsApp Central (Loja)" value={whatsappDono} onChange={e => setWhatsappDono(e.target.value)} />
                       <Input label="WhatsApp Logística (Motoboy)" value={whatsappEntregador} onChange={e => setWhatsappEntregador(e.target.value)} />
                    </div>
                 </div>

                 <div className="p-10 bg-[#1e1b4b] rounded-[48px] text-center border-2 border-amber-600/20 shadow-2xl">
                    <p className="text-amber-500 font-bold uppercase tracking-[0.5em] mb-6 text-xs italic">🔐 Nível 2 - Licenciador & Hardware ID</p>
                    {!areaTecnicaLiberada ? (
                       <div className="space-y-4 max-w-sm mx-auto">
                          <Input type="password" placeholder="PASSCODE" value={senhaTecnica} onChange={e => setSenhaTecnica(e.target.value)} className="text-center text-3xl tracking-[1em] font-mono" />
                          <Button variant="warning" className="w-full py-5 uppercase text-xs font-black" onClick={() => { if(senhaTecnica === "36711637") setAreaTecnicaLiberada(true); else alert("NEGADO."); }}>Desbloquear Nível 2</Button>
                       </div>
                    ) : (
                       <div className="space-y-8 animate-in slide-in-from-bottom-5 duration-700">
                          <div className="bg-black/40 p-6 rounded-3xl border border-white/5 text-left shadow-inner">
                             <p className="text-gray-400 text-[10px] font-bold uppercase mb-4 tracking-widest">Identificador do Dispositivo (Suffix)</p>
                             <div className="flex gap-4 items-center">
                                <span className="text-blue-500 font-mono text-xl font-black">ID-</span>
                                <input 
                                  className="bg-transparent border-b-2 border-blue-600 outline-none text-white text-xl font-black tracking-widest w-full font-mono"
                                  value={idSuffix}
                                  onChange={e => setIdSuffix(e.target.value.toUpperCase())}
                                />
                             </div>
                             <p className="text-[8px] text-gray-600 mt-2 uppercase tracking-[0.2em] font-black italic">* Este token mapeia a loja remotamente.</p>
                          </div>
                          
                          <div className="space-y-6 max-w-md mx-auto">
                             <Input label="Manual Data Início" type="date" value={dataAtivacao} onChange={e => setDataAtivacao(e.target.value)} />
                             <Input label="Chave de Validação DRM" placeholder="XXXX-XXXX-XXXX" value={keyDigitada} onChange={e => setKeyDigitada(e.target.value)} />
                             
                             <div className="grid grid-cols-1 gap-2">
                                <Button variant="success" className="py-4 text-[10px] uppercase font-black" onClick={() => {
                                   if(chavesValidas.includes(keyDigitada)) {
                                      setDataAtivacao(new Date().toISOString().split('T')[0]);
                                      setLicencaDuracao(30); setIsDemo(false);
                                      alert("✅ ACESSO 30 DIAS LIBERADOS!"); window.location.reload();
                                   } else alert("CHAVE INVÁLIDA.");
                                }}>Liberar 30 Dias</Button>
                                <Button variant="primary" className="py-4 text-[10px] uppercase font-black" onClick={() => {
                                   if(chavesValidas.includes(keyDigitada)) {
                                      setDataAtivacao(new Date().toISOString().split('T')[0]);
                                      setLicencaDuracao(15); setIsDemo(true);
                                      alert("✅ MODO DEMO ATIVADO!"); window.location.reload();
                                   } else alert("CHAVE INVÁLIDA.");
                                }}>Liberar 15 Dias (DEMO)</Button>
                                <Button variant="purple" className="py-4 text-[10px] uppercase font-black" onClick={() => {
                                   if(chavesValidas.includes(keyDigitada)) {
                                      setDataAtivacao(new Date().toISOString().split('T')[0]);
                                      setLicencaDuracao(5); setIsDemo(false);
                                      alert("✅ MODO TESTE ATIVADO!"); window.location.reload();
                                   } else alert("CHAVE INVÁLIDA.");
                                }}>Liberar 5 Dias (TESTE)</Button>
                             </div>
                             <Button variant="danger" className="w-full py-4 text-[10px] uppercase font-black mt-4 italic shadow-inner" onClick={() => {
                                setDataAtivacao("2000-01-01"); setLicencaDuracao(0);
                                alert("⚠️ ADMIN BLOQUEADO COM SUCESSO."); window.location.reload();
                             }}>Bloquear Sistema Admin</Button>
                          </div>
                       </div>
                    )}
                 </div>

                 <Button variant="danger" className="w-full py-5 text-[10px] uppercase font-black opacity-30 hover:opacity-100 italic transition-all" onClick={() => { if(confirm("⚠️ WIPEOUT TOTAL? Todos os dados de vendas e clientes serão excluídos.")) { localStorage.clear(); window.location.reload(); } }}>Resetar para Padrão de Fábrica</Button>
              </div>
           </Card>
        </main>
      </div>
    );
  }

  // TELA DE BLOQUEIO GLOBAL (LICENÇA EXPIRADA)
  if (lockStatus.active) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 bg-center bg-no-repeat bg-contain" style={{ backgroundImage: "url('/banner.png')" }}></div>
        <Card className="max-w-md border-red-600 border-2 relative z-10 p-10 shadow-[0_0_100px_rgba(220,38,38,0.2)]">
          <h1 className="text-4xl font-black text-red-600 mb-4 uppercase tracking-tighter italic italic">Acesso Bloqueado</h1>
          <p className="text-white font-bold mb-8 leading-relaxed uppercase text-[10px] tracking-[0.2em]">{lockStatus.reason}</p>
          <div className="border-t border-red-900/30 pt-10 mt-10 space-y-4">
             <Input placeholder="USUÁRIO TÉCNICO" value={usuario} onChange={e => setUsuario(e.target.value)} />
             <Input placeholder="SENHA TÉCNICA" type="password" value={senha} onChange={e => setSenha(e.target.value)} />
             <Button variant="danger" className="w-full text-[10px] font-black uppercase py-4" onClick={handleLogin}>Bypass Emergencial</Button>
          </div>
          <div className="text-[9px] text-gray-800 mt-10 font-mono font-black tracking-widest uppercase italic">NODE_HW_BIND: {idSistema}</div>
        </Card>
      </div>
    );
  }

  // TELA DE LOGIN ADMIN PADRÃO
  if (!logado) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 bg-center bg-no-repeat bg-contain" style={{ backgroundImage: "url('/banner.png')" }}></div>
        <Card className="w-full max-w-md border-blue-600/30 relative z-10 shadow-2xl">
          <div className="text-center mb-10">
            <img src="/logo.png" alt="L" className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-blue-600 shadow-2xl transition-transform hover:scale-105" />
            <h1 className="text-4xl font-black text-blue-500 italic tracking-tighter uppercase">ZaptGo</h1>
            <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mt-2 italic opacity-60">Enterprise Logistics Terminal</p>
          </div>
          <div className="space-y-4">
            <Input label="Terminal ID" value={usuario} onChange={e => setUsuario(e.target.value)} />
            <Input label="Passcode Mestre" type="password" value={senha} onChange={e => setSenha(e.target.value)} />
            <Button onClick={handleLogin} className="w-full py-4 text-sm font-black uppercase tracking-widest shadow-blue-900/50 italic">Validar Acesso</Button>
          </div>
        </Card>
      </div>
    );
  }

  // ==============================================================================
  // 🖼️ INTERFACE OPERACIONAL (DASHBOARD ADMIN)
  // ==============================================================================

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-32 relative overflow-hidden flex flex-col">
      {/* BACKGROUND WATERMARK */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03] bg-center bg-no-repeat bg-contain scale-150" style={{ backgroundImage: "url('/banner.png')" }}></div>

      {/* EASTER EGG (JOÃO 14:6) */}
      {mostrarEasterEgg && (
        <div 
          className="fixed inset-0 bg-black/98 z-[1000] flex items-center justify-center p-10 text-center animate-in fade-in duration-500 cursor-pointer"
          onClick={() => { setMostrarEasterEgg(false); setCliquesLogo(0); }}
        >
          <div className="max-w-2xl space-y-8">
            <h2 className="text-5xl md:text-7xl text-yellow-500 font-serif italic leading-snug">"Eu sou o caminho, a verdade e a vida. Ninguém vem ao Pai, a não ser por mim"</h2>
            <p className="text-blue-500 font-bold text-3xl tracking-[0.3em] uppercase">João 14:6</p>
            <p className="text-gray-700 text-[10px] uppercase font-black tracking-widest mt-20 italic animate-pulse">[ Toque em qualquer lugar para sair ]</p>
          </div>
        </div>
      )}

      {/* MODAL F2 - BUSCA RÁPIDA A-Z */}
      {showF2Modal && (
        <div className="fixed inset-0 bg-black/95 z-[900] flex items-center justify-center p-6 animate-in zoom-in-95 duration-200" onClick={() => setShowF2Modal(false)}>
           <Card className="w-full max-w-2xl max-h-[80vh] flex flex-col border-blue-500/30 shadow-[0_0_100px_rgba(59,130,246,0.1)]" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-black uppercase italic text-blue-500 tracking-tighter">Consulta Rápida A-Z (Atalho F2)</h3>
                 <span className="text-[10px] text-gray-600 font-black uppercase">Pressione ESC para fechar</span>
              </div>
              <div className="overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                 {clientes.sort((a,b) => a.nome.localeCompare(b.nome)).map(c => (
                    <div 
                      key={c.codigo || c.id} 
                      className="p-4 bg-slate-900/50 border border-blue-900/20 rounded-2xl flex justify-between items-center hover:bg-blue-600/20 cursor-pointer transition-all group"
                      onClick={() => { setClienteVenda(c); setBuscaVenda(c.nome); setAba("vendas"); setShowF2Modal(false); }}
                    >
                       <div>
                          <p className="font-black text-white uppercase group-hover:text-blue-400 italic">{c.nome}</p>
                          <p className="text-[10px] text-gray-500 font-bold italic tracking-widest opacity-60">Alias: {c.apelido || "---"}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] text-blue-500 font-mono font-black">REG: {c.codigo}</p>
                          <p className="text-[9px] text-gray-600 truncate max-w-[150px] italic">{c.endereco}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </Card>
        </div>
      )}

      {/* MODAL EXIT & BACKUP */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/95 z-[1100] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <Card className="max-w-md text-center border-yellow-600/30 p-10 shadow-[0_0_80px_rgba(234,179,8,0.1)]">
              <div className="text-6xl mb-6">💾</div>
              <h3 className="text-xl font-black mb-4 uppercase italic tracking-tighter text-yellow-500">Proteger Dados & Sair?</h3>
              <p className="text-gray-400 text-xs mb-10 uppercase tracking-widest font-bold leading-relaxed opacity-60">
                 Deseja realizar um backup preventivo das informações de hoje antes de fechar o terminal operacional?
              </p>
              <div className="flex flex-col gap-3">
                 <Button variant="success" className="w-full py-4 uppercase font-black text-[10px] tracking-widest" onClick={executarBackupTotal}>Fazer Backup Completo</Button>
                 <div className="grid grid-cols-2 gap-3">
                    <Button variant="danger" className="py-4 uppercase font-black text-[10px] tracking-widest" onClick={() => window.location.reload()}>Sair Agora</Button>
                    <Button variant="secondary" className="py-4 uppercase font-black text-[10px] tracking-widest" onClick={() => setShowExitConfirm(false)}>Cancelar</Button>
                 </div>
              </div>
           </Card>
        </div>
      )}

      {/* HEADER MASTER */}
      <header className="bg-[#0f172a]/95 backdrop-blur-xl border-b border-blue-900/50 sticky top-0 z-[100] p-4 shadow-2xl">
        {isDemo && (
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 bg-amber-500 text-black px-8 py-1 rounded-b-xl text-[10px] font-black uppercase tracking-widest cursor-pointer shadow-lg animate-pulse"
            onClick={() => alert("Não deixe para amanhã, contrate hoje os serviços da ZaptVitrine para alavancar seus negócios, entre em contato com o suporte.")}
          >
            MODO DEMONSTRAÇÃO ATIVO
          </div>
        )}
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img 
              src="/logo.png" 
              className="w-12 h-12 rounded-full border-2 border-blue-600 cursor-pointer select-none active:scale-90 shadow-lg"
              onClick={() => { if(usuario === 'admin'){ const n = cliquesLogo + 1; setCliquesLogo(n); if(n === 7) setMostrarEasterEgg(true); } }}
              alt="Logo"
            />
            <div>
              <h2 className="text-xl font-black text-white leading-none tracking-tighter uppercase italic tracking-widest">ZaptGo</h2>
              <p className="text-[10px] text-blue-400 font-bold tracking-widest uppercase opacity-70">Operacional v.1.00</p>
            </div>
          </div>
          <div className="text-right flex items-center gap-6">
            <div className="hidden md:block">
               <p className="text-[10px] font-mono text-gray-500 uppercase tracking-tighter font-bold opacity-50 italic text-right">Licença: 16/06/2026 ZaptGO V. 1.00</p>
               <div className="bg-blue-950/50 border border-blue-500/30 px-3 py-1 rounded-full mt-1 inline-block">
                 <span className="text-blue-400 font-black text-[9px] uppercase tracking-widest italic">TERMINAL: {idSistema}</span>
               </div>
            </div>
            <button onClick={() => setShowExitConfirm(true)} className="p-2 bg-red-950/20 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all font-black text-xl shadow-inner">✕</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-10 relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* ABA: FLUXO DE CAIXA (ESTADO ATIVO) */}
        {aba === "caixa" && (
          <div className="grid md:grid-cols-3 gap-8 animate-in fade-in duration-500">
            <Card className="md:col-span-2 border-blue-500/10 shadow-blue-900/10">
              <h3 className="text-xl font-black mb-6 flex items-center gap-3 uppercase italic tracking-tighter text-blue-400">Terminal de Fluxo de Caixa</h3>
              <div className="flex flex-col md:flex-row gap-8 items-center bg-[#020617] p-8 rounded-[32px] border border-blue-900/30 shadow-inner">
                <div className="flex-1 text-center md:text-left">
                  <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1 italic opacity-50">Sincronização Cloud</p>
                  <div className={`text-2xl font-black italic tracking-tighter ${diaAberto ? 'text-green-500' : 'text-red-500'}`}>
                    {diaAberto ? "● TERMINAL ATIVO" : "○ TERMINAL OFF-LINE"}
                  </div>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                  <Button variant="success" onClick={() => setDiaAberto(true)} className="flex-1 px-10 text-[10px] uppercase font-black italic tracking-widest">Abrir Dia</Button>
                  <Button variant="danger" onClick={() => {
                     const pendentes = pedidos.filter(p => p.status !== "ENTREGUE" && p.status !== "CANCELADO");
                     if(pendentes.length > 0) alert("BLOQUEIO: Finalize todos os pedidos antes de arquivar o dia!");
                     else {
                        const total = pedidos.reduce((a, b) => b.status === "ENTREGUE" ? a + b.total : a, 0);
                        setHistoricoVendas([{ id: Date.now(), data: new Date().toLocaleString(), total, pedidos: [...pedidos] }, ...historicoVendas]);
                        setPedidos([]); setDiaAberto(false);
                        alert("✅ Dados de faturamento arquivados com sucesso!");
                     }
                  }} className="flex-1 px-10 text-[10px] uppercase font-black italic tracking-widest">Fechar Dia</Button>
                </div>
              </div>
            </Card>
            <Card className="flex flex-col justify-center text-center border-green-500/20 bg-green-950/5 shadow-green-900/10">
               <p className="text-gray-500 text-[10px] font-black uppercase mb-2 tracking-widest italic opacity-60">Receita Bruta Acumulada</p>
               <h4 className="text-5xl font-black text-green-400 italic tracking-tighter font-mono">
                 R$ {pedidos.reduce((acc, p) => p.status === "ENTREGUE" ? acc + p.total : acc, 0).toFixed(2)}
               </h4>
               <p className="text-[10px] text-gray-600 mt-4 uppercase font-bold tracking-widest italic opacity-40">{pedidos.length} Pedidos Processados</p>
            </Card>
          </div>
        )}

        {/* ABA: LOGÍSTICA / PEDIDOS (COM COLOR-CODING ATUALIZADO) */}
        {aba === "pedidos" && (
          <Card className="border-blue-500/5 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
              <h3 className="text-2xl font-black italic uppercase tracking-tighter text-blue-500 tracking-[0.2em]">Fila de Entrega</h3>
              <div className="flex gap-2 w-full md:w-auto">
                <Button variant="primary" onClick={() => setAba("vendas")} className="flex-1 text-[10px] font-black uppercase tracking-widest shadow-blue-900/50 italic">+ Novo Pedido</Button>
                <Button variant="ghost" onClick={() => setAba("cadastro")} className="flex-1 text-[10px] font-black uppercase tracking-widest shadow-blue-900/50 italic">Cadastrar Cliente</Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-[10px] text-gray-500 uppercase tracking-widest border-b border-blue-900/30 font-black italic opacity-60">
                  <tr>
                    <th className="pb-6 px-2">#ID</th>
                    <th className="pb-6 px-2">Cliente / Alias</th>
                    <th className="pb-6 px-2">Logradouro</th>
                    <th className="pb-6 px-2">Pgto</th>
                    <th className="pb-6 px-2">Total</th>
                    <th className="pb-6 px-2">Status</th>
                    <th className="pb-6 px-2 text-right">Comando</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-900/10">
                  {pedidos.map(p => {
                    const c = (clientes || []).find(item => item.nome === p.cliente) || {};
                    return (
                      <tr key={p.id} className="hover:bg-blue-900/5 transition-all text-xs group">
                        <td className="py-6 px-2 font-mono font-bold text-blue-500 italic opacity-80">#{p.id.toString().slice(-6)}</td>
                        <td className="py-6 px-2 uppercase font-black text-slate-100 italic group-hover:text-blue-400 transition-colors">{p.cliente}</td>
                        <td className="py-6 px-2 truncate max-w-[150px] font-bold text-slate-400 italic opacity-60">{c.endereco || "N/A"}</td>
                        <td className="py-6 px-2 uppercase text-[9px] font-black tracking-tighter opacity-80">{p.pagamento}</td>
                        <td className="py-6 px-2 font-black text-green-400 italic tracking-tighter">R$ {p.total.toFixed(2)}</td>
                        <td className="py-6 px-2">
                           <select 
                             value={p.status}
                             onChange={(e) => setPedidos(pedidos.map(it => it.id === p.id ? {...it, status: e.target.value} : it))}
                             className={`border-0 text-[10px] font-black p-2 rounded-xl outline-none uppercase tracking-tighter shadow-lg transition-all cursor-pointer ${getStatusBadgeStyle(p.status)}`}
                           >
                             <option value="EM ROTA DE ENTREGA" className="bg-[#0f172a]">EM ROTA</option>
                             <option value="ENTREGUE" className="bg-[#0f172a]">ENTREGUE</option>
                             <option value="CANCELADO" className="bg-[#0f172a]">CANCELADO</option>
                           </select>
                        </td>
                        <td className="py-6 px-2 text-right">
                          <Button variant="success" onClick={() => dispararLogisticaWA(p)} className="text-[10px] py-2 px-4 uppercase font-black italic shadow-inner">Dispatch</Button>
                        </td>
                      </tr>
                    )
                  })}
                  {pedidos.length === 0 && (
                    <tr><td colSpan="7" className="py-20 text-center text-gray-700 uppercase font-black tracking-[0.5em] italic opacity-30">Nenhuma entrega ativa no radar</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* ABA: LANÇAMENTO DE VENDAS (FUZZY SEARCH DROPDOWN) */}
        {aba === "vendas" && (
           <div className="grid md:grid-cols-3 gap-8 animate-in slide-in-from-right-5 duration-500">
             <div className="md:col-span-2 space-y-6">
                <Card className="relative overflow-visible">
                  <h3 className="text-xs font-black text-blue-500 uppercase tracking-[0.2em] mb-4 italic">Seletor de Cliente (Fuzzy Match)</h3>
                  <Input 
                    placeholder="Comece a digitar o nome (Auto-suggest ativo)..." 
                    value={buscaVenda} 
                    onChange={e => { setBuscaVenda(e.target.value); setClienteVenda(null); }} 
                  />
                  {sugestoesVenda.length > 0 && (
                    <div className="absolute left-6 right-6 top-[110px] bg-[#020617] border border-blue-900/50 rounded-[24px] z-[200] overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,1)]">
                       {sugestoesVenda.map(c => (
                          <div 
                            key={c.codigo || c.id} 
                            className="p-5 hover:bg-blue-600/30 cursor-pointer border-b border-blue-900/10 flex justify-between items-center group transition-colors"
                            onClick={() => { setClienteVenda(c); setBuscaVenda(c.nome); }}
                          >
                             <span className="font-black text-white uppercase italic group-hover:text-blue-400 transition-colors">{c.nome}</span>
                             <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest opacity-60">Alias: {c.apelido || "---"}</span>
                          </div>
                       ))}
                    </div>
                  )}
                </Card>
                <Card>
                   <h3 className="text-xs font-black text-blue-500 uppercase tracking-[0.2em] mb-4 italic">Inserção de Mercadoria</h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                      <Input placeholder="Produto / SKU" value={vendaInput.produto} onChange={e => setVendaInput({...vendaInput, produto: e.target.value})} />
                      <Input placeholder="Preço Unit" type="number" value={vendaInput.valor} onChange={e => setVendaInput({...vendaInput, valor: e.target.value})} />
                      <Input placeholder="Quantidade" type="number" value={vendaInput.qtd} onChange={e => setVendaInput({...vendaInput, qtd: e.target.value})} />
                   </div>
                   <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-[0.2em] italic" onClick={() => {
                     if (!vendaInput.produto || !vendaInput.valor) return;
                     setItensVenda([...itensVenda, { ...vendaInput, id: Date.now(), total: Number(vendaInput.valor) * Number(vendaInput.qtd || 1) }]);
                     setVendaInput({ produto: "", valor: "", qtd: "" });
                   }}>Lançar Item no Pedido</Button>
                   <div className="mt-8 space-y-3">
                     {itensVenda.map(item => (
                       <div key={item.id} className="flex justify-between items-center bg-blue-950/20 p-5 rounded-3xl border border-blue-900/20">
                         <span className="text-sm font-black uppercase italic tracking-tighter text-slate-100">{item.produto} (x{item.qtd || 1})</span>
                         <div className="flex items-center gap-6">
                            <span className="text-green-500 font-black italic tracking-tighter font-mono">R$ {item.total.toFixed(2)}</span>
                            <button onClick={() => setItensVenda(itensVenda.filter(i => i.id !== item.id))} className="text-red-500 font-bold hover:scale-125 transition-transform text-xl">×</button>
                         </div>
                       </div>
                     ))}
                   </div>
                </Card>
             </div>
             <Card className="flex flex-col h-full border-blue-500/20 shadow-blue-900/10">
                <p className="text-xs font-black text-gray-500 uppercase mb-4 tracking-[0.2em] italic text-center opacity-40">Fechamento de Venda</p>
                <div className="grid grid-cols-2 gap-3 mb-10">
                  {["PIX", "DINHEIRO", "CARTÃO", "PENDENTE"].map(m => (
                    <button key={m} onClick={() => setFormaPagamento(m)} className={`py-6 rounded-[28px] text-[10px] font-black transition-all border ${formaPagamento === m ? 'bg-blue-600 border-white text-white shadow-xl scale-105' : 'bg-slate-900 border-slate-700 text-slate-500 hover:bg-slate-800'}`}>{m}</button>
                  ))}
                </div>
                <div className="mt-auto border-t border-blue-900/30 pt-10 text-center">
                   <p className="text-gray-500 text-[10px] uppercase font-black tracking-[0.3em] mb-4 italic opacity-50">Faturamento Final</p>
                   <h2 className="text-6xl font-black text-green-400 mb-10 italic tracking-tighter font-mono">R$ {itensVenda.reduce((a,b) => a+b.total, 0).toFixed(2)}</h2>
                   <Button variant="success" className="w-full py-6 text-xl font-black uppercase italic tracking-tighter shadow-green-900/40" onClick={() => {
                     if(itensVenda.length === 0 || !formaPagamento) { alert("DADOS INCOMPLETOS: Adicione itens e o método de pagamento."); return; }
                     const novoP = { id: Date.now(), cliente: clienteVenda ? clienteVenda.nome : (buscaVenda || "BALCÃO_AVULSO"), total: itensVenda.reduce((a,b) => a+b.total, 0), pagamento: formaPagamento, status: "EM ROTA DE ENTREGA", dataFormatada: new Date().toLocaleString(), itens: [...itensVenda] };
                     setPedidos([novoP, ...pedidos]); setItensVenda([]); setFormaPagamento(""); setBuscaVenda(""); setAba("pedidos");
                   }}>Despachar Pedido</Button>
                </div>
             </Card>
           </div>
        )}

        {/* ABA: BANCO DE DADOS DE CLIENTES (PERFORMANCE OPTIMIZED) */}
        {aba === "clientes" && (
          <Card className="animate-in fade-in duration-500 shadow-blue-900/5">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
               <h3 className="text-2xl font-black italic uppercase tracking-tighter text-blue-500 tracking-[0.2em]">Diretório de Inteligência</h3>
               <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                  <Input placeholder="Filtrar por nome..." className="max-w-md" value={buscaBanco} onChange={e => setBuscaBanco(e.target.value)} />
                  <Button variant={ordemRecente ? "warning" : "ghost"} className="text-[10px] uppercase font-black tracking-widest px-8" onClick={() => setOrdemRecente(!ordemRecente)}>
                     {ordemRecente ? "Exibindo: Cronológico" : "Ordenar por Alfabeto"}
                  </Button>
               </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {databaseClientes.map(c => (
                 <div key={c.codigo || c.id} className="bg-slate-900/70 p-8 rounded-[40px] border border-blue-900/30 hover:border-blue-500/50 transition-all group shadow-inner relative overflow-hidden">
                    <p className="text-blue-500 font-mono text-[9px] uppercase font-black mb-2 tracking-widest italic opacity-60">REG_SYS: {c.codigo}</p>
                    <h4 className="font-black text-white uppercase text-lg group-hover:text-blue-400 transition-colors truncate italic">{c.nome}</h4>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest italic mb-6 opacity-50">"{c.apelido || "---"}"</p>
                    <div className="space-y-2 text-[10px] text-gray-400 font-bold uppercase mb-8 italic opacity-70">
                        <p className="truncate">🏠 {c.endereco}</p>
                        <p className="text-blue-400 tracking-tighter">📍 REF: {c.referencia || "SEM REFERÊNCIA"}</p>
                    </div>
                    <div className="flex gap-4 mb-8">
                       {c.foto1 && <img src={c.foto1} className="w-20 h-20 object-cover rounded-[20px] border-2 border-blue-900/50 cursor-pointer shadow-2xl hover:scale-110 active:scale-90 transition-all" onClick={() => copiarImagemBinaria(c.foto1)} alt="F1" />}
                       {c.foto2 && <img src={c.foto2} className="w-20 h-20 object-cover rounded-[20px] border-2 border-blue-900/50 cursor-pointer shadow-2xl hover:scale-110 active:scale-90 transition-all" onClick={() => copiarImagemBinaria(c.foto2)} alt="F2" />}
                       {(!c.foto1 && !c.foto2) && <div className="flex-1 h-20 border border-dashed border-gray-800 rounded-[24px] flex items-center justify-center text-[9px] text-gray-700 uppercase font-black italic opacity-40">Sem Mídias Registradas</div>}
                    </div>
                    <div className="flex gap-3">
                       <Button variant="ghost" className="flex-1 text-[10px] py-3 uppercase font-black italic" onClick={() => { setFormCliente(c); setAba("cadastro"); }}>Editar</Button>
                       <Button variant="danger" className="text-[10px] py-3 px-6 italic" onClick={() => { if(confirm("APAGAR REGISTRO?")) setClientes(clientes.filter(i => (i.id || i.codigo) !== (c.id || c.codigo))) }}>×</Button>
                    </div>
                 </div>
               ))}
            </div>
          </Card>
        )}

        {/* ABA: AUDITORIA / RELATÓRIOS (ESTABILIZADA E RECONSTRUÍDA) */}
        {aba === "relatorios" && (
           <div className="space-y-10 animate-in slide-in-from-bottom-5 duration-700 pb-10">
              <Card className="border-blue-500/20">
                 <h3 className="text-xl font-black italic mb-8 uppercase tracking-[0.2em] text-blue-500">Métricas de Auditoria Financeira</h3>
                 <div className="grid md:grid-cols-2 gap-6 mb-10">
                    <Input label="Data Inicial do Ciclo" type="date" value={filtrosRelatorio.inicio} onChange={e => setFiltrosRelatorio({...filtrosRelatorio, inicio: e.target.value})} />
                    <Input label="Data Final do Ciclo" type="date" value={filtrosRelatorio.fim} onChange={e => setFiltrosRelatorio({...filtrosRelatorio, fim: e.target.value})} />
                 </div>
                 <Button className="w-full font-black uppercase tracking-[0.3em] py-5 italic shadow-blue-900/40" onClick={executarAuditoria}>Processar Dados Analíticos</Button>
              </Card>

              {resultadoRelatorio && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                  <Card className="border-blue-500/30 bg-blue-950/10 shadow-inner">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 text-center p-10">
                        <div className="space-y-2">
                          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em] opacity-60 italic">Volume de Entregas</p>
                          <h2 className="text-7xl font-black text-blue-400 italic tracking-tighter font-mono">{resultadoRelatorio.qtd}</h2>
                        </div>
                        <div className="space-y-2">
                          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em] opacity-60 italic">Total em Gaveta</p>
                          <h2 className="text-7xl font-black text-green-400 italic tracking-tighter font-mono">R$ {resultadoRelatorio.total.toFixed(2)}</h2>
                        </div>
                    </div>

                    {/* Viewport de itens vendidos */}
                    <div className="mt-10 border-t border-blue-900/30 pt-8">
                       <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-6 italic">Detalhamento de Saídas por SKU</p>
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {Object.entries(resultadoRelatorio.itens).map(([nome, qtd]) => (
                             <div key={nome} className="bg-slate-900/60 p-4 rounded-2xl border border-blue-900/10 flex justify-between items-center group hover:bg-blue-900/20 transition-all">
                                <span className="text-xs font-black uppercase italic tracking-tighter text-slate-300">{nome}</span>
                                <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg">x{qtd}</span>
                             </div>
                          ))}
                       </div>
                    </div>

                    {/* PAINEL DE AÇÃO DE 3 BOTÕES */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
                       <Button variant="success" className="text-[10px] font-black uppercase tracking-widest py-6 italic shadow-green-900/20" onClick={salvarSnapshotRelatorio}>💾 Salvar</Button>
                       <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest py-6 italic border-blue-500 text-blue-500" onClick={enviarWhatsAppRelatorio}>📱 Compartilhar</Button>
                       <Button variant="danger" className="text-[10px] font-black uppercase tracking-widest py-6 italic shadow-red-900/20" onClick={() => setResultadoRelatorio(null)}>🗑️ Apagar</Button>
                    </div>
                  </Card>
                  
                  {/* Histórico de Auditorias Arquivadas */}
                  {relatoriosSalvos.length > 0 && (
                    <div className="space-y-4">
                       <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6 italic">Arquivamentos Recentes</p>
                       {relatoriosSalvos.slice(0, 5).map((r, i) => (
                          <div key={i} className="bg-slate-900/40 border border-blue-900/10 p-6 rounded-[32px] flex justify-between items-center group hover:bg-slate-900/80 transition-all cursor-default">
                             <div>
                                <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest italic">{r.inicio} a {r.fim}</p>
                                <p className="font-black text-white italic tracking-tighter text-lg mt-1">Líquido: R$ {r.total.toFixed(2)}</p>
                             </div>
                             <div className="text-right">
                                <p className="text-[9px] text-gray-600 font-bold uppercase italic">Sessão Processada</p>
                                <p className="text-[9px] text-gray-700 font-mono mt-1">{r.dataProcessamento}</p>
                             </div>
                          </div>
                       ))}
                    </div>
                  )}
                </div>
              )}
           </div>
        )}

        {/* ABA: CADASTRO DE CLIENTE */}
        {aba === "cadastro" && (
           <Card className="max-w-4xl mx-auto border-blue-500/20 shadow-blue-900/20 animate-in slide-in-from-bottom-5 duration-500">
              <h3 className="text-2xl font-black mb-10 italic uppercase text-blue-400 tracking-tighter tracking-[0.2em]">Registro Central</h3>
              <div className="grid md:grid-cols-2 gap-8 mb-10 text-left">
                 <Input label="Razão Social / Nome Completo" value={formCliente.nome} onChange={e => setFormCliente({...formCliente, nome: e.target.value})} />
                 <Input label="Identificador de Venda / Alias" value={formCliente.apelido} onChange={e => setFormCliente({...formCliente, apelido: e.target.value})} />
                 <Input label="WhatsApp Principal (DDD)" value={formCliente.telefone} onChange={e => setFormCliente({...formCliente, telefone: e.target.value})} />
                 <Input label="Logradouro / Rua / Bairro" value={formCliente.endereco} onChange={e => setFormCliente({...formCliente, endereco: e.target.value})} />
              </div>
              <div className="bg-[#020617] p-8 rounded-[40px] border border-blue-900/30 mb-10 space-y-8 text-left shadow-inner">
                 <Input label="Referência Visual (Landmark)" value={formCliente.referencia} onChange={e => setFormCliente({...formCliente, referencia: e.target.value})} />
                 <div className="space-y-3">
                   <Input label="Mapeamento Geográfico (Graus Decimais ou DMS)" placeholder="Ex: -3.7416, -40.9778" value={formCliente.coordenadas} onChange={e => setFormCliente({...formCliente, coordenadas: e.target.value})} />
                   <p className="text-[9px] text-gray-700 font-black uppercase tracking-widest italic ml-2 opacity-50">* O ZaptGo Engine processa automaticamente DD e DMS para a rota do motorista.</p>
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-8 mb-12">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-gray-500 tracking-[0.3em] text-left block italic opacity-60">Foto Fachada / Exterior</label>
                    <input type="file" className="block w-full text-[10px] text-blue-600 font-black uppercase file:bg-blue-600 file:border-0 file:rounded-xl file:text-white file:px-4 file:py-2 file:mr-4 file:cursor-pointer" onChange={e => {
                       const reader = new FileReader();
                       reader.onload = (ev) => setFormCliente({...formCliente, foto1: ev.target.result});
                       reader.readAsDataURL(e.target.files[0]);
                    }} />
                    {formCliente.foto1 && <img src={formCliente.foto1} className="w-full h-32 rounded-[24px] object-cover border-2 border-blue-600 shadow-2xl" alt="P" />}
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-gray-500 tracking-[0.3em] text-left block italic opacity-60">Foto Referência / Mapa</label>
                    <input type="file" className="block w-full text-[10px] text-blue-600 font-black uppercase file:bg-blue-600 file:border-0 file:rounded-xl file:text-white file:px-4 file:py-2 file:mr-4 file:cursor-pointer" onChange={e => {
                       const reader = new FileReader();
                       reader.onload = (ev) => setFormCliente({...formCliente, foto2: ev.target.result});
                       reader.readAsDataURL(e.target.files[0]);
                    }} />
                    {formCliente.foto2 && <img src={formCliente.foto2} className="w-full h-32 rounded-[24px] object-cover border-2 border-blue-600 shadow-2xl" alt="P" />}
                 </div>
              </div>
              <Button variant="success" className="w-full py-6 text-xl font-black uppercase italic tracking-tighter italic shadow-green-900/40" onClick={() => {
                if (!formCliente.nome || !formCliente.telefone) { alert("⚠️ ERRO: Razão Social e WhatsApp são mandatórios."); return; }
                const dd = parseDMSToDD(formCliente.coordenadas);
                const ident = formCliente.codigo || Date.now();
                const exibe = (clientes || []).find(i => (i.codigo === formCliente.codigo || (i.id && i.id === formCliente.id)));
                if (exibe) {
                   setClientes(clientes.map(i => (i.codigo === formCliente.codigo || i.id === formCliente.id) ? {...formCliente, coordenadas: dd} : i));
                } else {
                   setClientes([...clientes, { ...formCliente, id: Date.now(), coordenadas: dd, codigo: Math.floor(1000 + Math.random() * 9000).toString() }]);
                }
                setAba("clientes"); setFormCliente({ nome: "", apelido: "", telefone: "", endereco: "", referencia: "", coordenadas: "", foto1: "", foto2: "" });
                alert("✅ Registro centralizado e sincronizado com sucesso.");
              }}>Sincronizar no Diretório</Button>
           </Card>
        )}

        {/* ABA: TÉCNICO (VASCO ACCESS - RECOVERY NODE) */}
        {aba === "tecnico" && modoTecnico && (
          <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-700">
            <Card className="border-purple-600/30 bg-[#0f172a]/90 shadow-purple-900/10">
               <h3 className="text-2xl font-black text-purple-400 italic mb-10 uppercase tracking-tighter">Terminal Suporte Crítico (Vasco)</h3>
               <div className="space-y-10">
                  <div className="p-8 bg-[#020617] rounded-[32px] border border-blue-900/30">
                     <p className="text-[10px] font-black text-blue-500 mb-6 uppercase tracking-widest italic opacity-50">Sincronização WhatsApp Gateway</p>
                     <div className="grid md:grid-cols-2 gap-8">
                        <Input label="Central WA Admin" value={whatsappDono} onChange={e => setWhatsappDono(e.target.value)} />
                        <Input label="Logística WA Driver" value={whatsappEntregador} onChange={e => setWhatsappEntregador(e.target.value)} />
                     </div>
                  </div>
                  
                  <div className="p-10 bg-[#1e1b4b] rounded-[48px] text-center border-2 border-amber-600/20 shadow-2xl">
                     <p className="text-amber-500 font-bold uppercase tracking-[0.5em] mb-6 text-xs italic">🔐 Licenciador DRM & Device ID</p>
                     
                     <div className="mb-8 bg-black/40 p-6 rounded-3xl border border-white/5 text-left shadow-inner">
                       <p className="text-gray-500 text-[10px] font-black uppercase mb-4 tracking-widest italic">Digital Store Fingerprint (Editable)</p>
                       <div className="flex gap-4 items-center">
                          <span className="text-blue-500 font-mono text-xl font-black italic">ID-</span>
                          <input 
                            className="bg-transparent border-b-2 border-blue-600 outline-none text-white text-xl font-black tracking-widest w-full font-mono uppercase italic"
                            value={idSuffix}
                            onChange={e => setIdSuffix(e.target.value.toUpperCase())}
                          />
                       </div>
                       <p className="text-[8px] text-gray-700 mt-2 uppercase tracking-[0.2em] font-black italic opacity-40">* Sufixo manual para logs remotos de aluguel.</p>
                     </div>

                     {!areaTecnicaLiberada ? (
                       <div className="space-y-4 max-w-sm mx-auto">
                          <Input type="password" placeholder="ENTER PASSCODE" value={senhaTecnica} onChange={e => setSenhaTecnica(e.target.value)} className="text-center text-3xl tracking-[1em] font-mono shadow-inner" />
                          <Button variant="warning" className="w-full py-5 uppercase text-xs font-black italic shadow-amber-950/40" onClick={() => { if(senhaTecnica === "36711637") setAreaTecnicaLiberada(true); else alert("ACCESS DENIED."); }}>Desbloquear Nível 2</Button>
                       </div>
                    ) : (
                       <div className="space-y-6 max-w-md mx-auto animate-in slide-in-from-bottom-5">
                          <Input label="Ativação Inicial (Manual)" type="date" value={dataAtivacao} onChange={e => setDataAtivacao(e.target.value)} />
                          <Input label="Token de Célula DRM" placeholder="XXXX-XXXX-XXXX" value={keyDigitada} onChange={e => setKeyDigitada(e.target.value)} />
                          <div className="grid grid-cols-1 gap-2">
                             <Button variant="success" className="py-4 text-[10px] uppercase font-black italic shadow-green-950/40" onClick={() => {
                                if(chavesValidas.includes(keyDigitada)) {
                                   setDataAtivacao(new Date().toISOString().split('T')[0]);
                                   setLicencaDuracao(30); setIsDemo(false);
                                   alert("✅ 30 DIAS LIBERADOS!"); window.location.reload();
                                } else alert("TOKEN INVÁLIDO.");
                             }}>Liberar Licença 30 Dias</Button>
                             <Button variant="primary" className="py-4 text-[10px] uppercase font-black italic shadow-blue-950/40" onClick={() => {
                                if(chavesValidas.includes(keyDigitada)) {
                                   setDataAtivacao(new Date().toISOString().split('T')[0]);
                                   setLicencaDuracao(15); setIsDemo(true);
                                   alert("✅ MODO DEMO ATIVADO!"); window.location.reload();
                                } else alert("TOKEN INVÁLIDO.");
                             }}>Ativar Modo Demo (15 Dias)</Button>
                          </div>
                          <Button variant="danger" className="w-full py-4 text-[10px] uppercase font-black mt-4 italic shadow-red-950/40" onClick={() => {
                             setDataAtivacao("2000-01-01"); setLicencaDuracao(0);
                             alert("⚠️ ADMIN BLOQUEADO."); window.location.reload();
                          }}>Invalidar Acesso Admin</Button>
                       </div>
                    )}
                  </div>

                  <Button variant="danger" className="w-full py-5 text-[10px] uppercase font-black opacity-30 hover:opacity-100 transition-all italic tracking-[0.2em]" onClick={() => { if(confirm("⚠️ WIPEOUT TOTAL? Todos os registros, configurações e bancos locais serão destruídos.")) { localStorage.clear(); window.location.reload(); } }}>Executar Limpeza de Fábrica (Wipeout)</Button>
               </div>
            </Card>
          </div>
        )}
      </main>

      {/* DOCK DE NAVEGAÇÃO MASTER (REDUZIDO E OTIMIZADO) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#020617]/98 backdrop-blur-3xl border-t border-blue-900/50 p-4 z-[200] shadow-[0_-15px_60px_rgba(0,0,0,1)]">
         <div className="max-w-5xl mx-auto flex justify-between gap-1.5">
            <button onClick={() => setAba("caixa")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "caixa" ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800'}`}>Caixa</button>
            <button disabled={!diaAberto} onClick={() => setAba("pedidos")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${["pedidos", "vendas", "cadastro"].includes(aba) ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800 disabled:opacity-10'}`}>Logística</button>
            <button onClick={() => setAba("clientes")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "clientes" ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800'}`}>Clientes</button>
            <button onClick={() => setAba("relatorios")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "relatorios" ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800'}`}>Auditoria</button>
            {modoTecnico && <button onClick={() => setAba("tecnico")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "tecnico" ? 'bg-purple-700 text-white shadow-xl shadow-purple-900/50 scale-105' : 'text-purple-900/50 hover:bg-purple-900/10'}`}>Suporte</button>}
            <button onClick={logout} className="px-6 py-4 rounded-[20px] bg-red-950/30 text-red-600 text-[9px] font-black uppercase italic border border-red-900/20 hover:bg-red-600 hover:text-white transition-all shadow-inner">Sair</button>
         </div>
      </nav>

    </div>
  );
}

// ================================================================================
// ZAPTGO ERP V6 - SYSTEM MODULE COMPLETE (STABLE BUILD)
// ================================================================================
    if (dir.toUpperCase() === "S" || dir.toUpperCase() === "W") dd *= -1;
    return dd.toFixed(6);
  };
  const resultados = matches.map((m) => calcular(m[1], m[2], m[3], m[4]));
  return resultados.join(", ");
};

/**
 * Cópia binária de imagem para o Clipboard (Blob Transfer).
 * Resolve permissões de segurança para permitir o "Ctrl+V" no WhatsApp.
 */
const copiarImagemBinaria = async (base64String) => {
  if (!base64String) return;
  try {
    const resposta = await fetch(base64String);
    const blob = await resposta.blob();
    const item = new ClipboardItem({ [blob.type]: blob });
    await navigator.clipboard.write([item]);
    alert("✅ Imagem Copiada! Pronta para colar (Ctrl+V) no WhatsApp.");
  } catch (err) {
    alert("⚠️ Erro de permissão ao copiar imagem.");
  }
};

// --- COMPONENTES DE INTERFACE (DESIGN SYSTEM ZAPTGO) ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-[#111827]/95 border border-blue-900/50 rounded-3xl p-6 shadow-2xl backdrop-blur-md ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", disabled = false }) => {
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-lg",
    secondary: "bg-gray-800 hover:bg-gray-700 text-white",
    success: "bg-green-600 hover:bg-green-700 text-white shadow-lg",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-lg",
    ghost: "bg-transparent border border-blue-800 text-blue-400 hover:bg-blue-900/20",
    purple: "bg-purple-700 hover:bg-purple-800 text-white shadow-lg",
    warning: "bg-amber-600 hover:bg-amber-700 text-white shadow-lg",
  };
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`px-4 py-3 rounded-2xl font-bold transition-all duration-200 active:scale-95 disabled:opacity-40 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="flex flex-col gap-1 w-full text-left">
    {label && <label className="text-[10px] text-gray-400 ml-2 font-black uppercase tracking-widest">{label}</label>}
    <input
      {...props}
      className="w-full bg-[#0f172a] border border-blue-900/50 rounded-2xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-colors font-medium placeholder:text-gray-600"
    />
  </div>
);

// --- COMPONENTE PRINCIPAL (CORE) ---

export default function App() {
  // ==============================================================================
  // 🔑 ESTADOS DE SEGURANÇA, LICENÇA E DISPOSITIVO
  // ==============================================================================
  const [logado, setLogado] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [modoTecnico, setModoTecnico] = useState(false);
  const [lockStatus, setLockStatus] = useState({ active: false, reason: "" });

  const [dataAtivacao, setDataAtivacao] = useState(() => localStorage.getItem("z_lic_start") || "2026-05-15");
  const [licencaDuracao, setLicencaDuracao] = useState(() => Number(localStorage.getItem("z_lic_days")) || 30);
  const [isDemo, setIsDemo] = useState(() => localStorage.getItem("z_is_demo") === "true");
  const chavesValidas = ["1B2-C3D4-E5F6", "K9J8-H7G6-F5E4", "X1Y2-Z3W4-V5U6", "99AA-88BB-77CC"];

  const [idSuffix, setIdSuffix] = useState(() => localStorage.getItem("z_id_suffix") || Math.random().toString(36).substr(2, 6).toUpperCase());
  const idSistema = useMemo(() => `ID-${idSuffix}`, [idSuffix]);

  const [cliquesLogo, setCliquesLogo] = useState(0);
  const [mostrarEasterEgg, setMostrarEasterEgg] = useState(false);
  const [areaTecnicaLiberada, setAreaTecnicaLiberada] = useState(false);
  const [senhaTecnica, setSenhaTecnica] = useState("");
  const [keyDigitada, setKeyDigitada] = useState("");

  // ==============================================================================
  // 📦 REPOSITÓRIOS E ESTADOS OPERACIONAIS
  // ==============================================================================
  const [aba, setAba] = useState("caixa");
  const [diaAberto, setDiaAberto] = useState(() => localStorage.getItem("z_day_state") === "true");
  const [clientes, setClientes] = useState(() => JSON.parse(localStorage.getItem("z_db_cli") || "[]"));
  const [pedidos, setPedidos] = useState(() => JSON.parse(localStorage.getItem("z_db_ped") || "[]"));
  const [historicoVendas, setHistoricoVendas] = useState(() => JSON.parse(localStorage.getItem("z_db_hist") || "[]"));
  const [relatoriosSalvos, setRelatoriosSalvos] = useState(() => JSON.parse(localStorage.getItem("z_db_reports") || "[]"));

  const [whatsappDono, setWhatsappDono] = useState(() => localStorage.getItem("z_cfg_wa_loja") || "");
  const [whatsappEntregador, setWhatsappEntregador] = useState(() => localStorage.getItem("z_cfg_wa_mot") || "");

  const [formCliente, setFormCliente] = useState({
    nome: "", apelido: "", telefone: "", endereco: "", referencia: "", coordenadas: "", foto1: "", foto2: ""
  });

  const [buscaVenda, setBuscaVenda] = useState("");
  const [clienteVenda, setClienteVenda] = useState(null);
  const [itensVenda, setItensVenda] = useState([]);
  const [vendaInput, setVendaInput] = useState({ produto: "", valor: "", qtd: "" });
  const [formaPagamento, setFormaPagamento] = useState("");
  const [buscaBanco, setBuscaBanco] = useState("");
  const [ordemRecente, setOrdemRecente] = useState(false);
  
  const [showF2Modal, setShowF2Modal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Estados de Auditoria (Estabilizados)
  const [filtrosRelatorio, setFiltrosRelatorio] = useState({ inicio: "", fim: "" });
  const [resultadoRelatorio, setResultadoRelatorio] = useState(null);

  // ==============================================================================
  // 🛡️ MIDDLEWARE DE SEGURANÇA E PROTEÇÃO
  // ==============================================================================

  const checarLicenciamento = useCallback(() => {
    if (modoTecnico) return { active: false, days: 99 };
    const agora = new Date();
    const dataInicio = new Date(dataAtivacao);
    const dataExpira = new Date(dataInicio);
    dataExpira.setDate(dataExpira.getDate() + licencaDuracao);
    const diffMs = dataExpira - agora;
    const diasRestantes = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    const lastCheck = Number(localStorage.getItem("z_integrity_ts") || 0);
    if (agora.getTime() < lastCheck) {
      setLockStatus({ active: true, reason: "VIOLAÇÃO DE INTEGRIDADE: RELÓGIO ADULTERADO." });
      return { active: true, days: 0 };
    }
    localStorage.setItem("z_integrity_ts", agora.getTime().toString());

    if (agora > dataExpira) {
      setLockStatus({ active: true, reason: "LICENÇA EXPIRADA. POR FAVOR, ENTRE EM CONTATO COM O SUPORTE TÉCNICO." });
      return { active: true, days: 0 };
    }
    return { active: false, days: diasRestantes };
  }, [dataAtivacao, licencaDuracao, modoTecnico]);

  useEffect(() => {
    checarLicenciamento();
    const timer = setInterval(checarLicenciamento, 60000);
    return () => clearInterval(timer);
  }, [checarLicenciamento]);

  useEffect(() => {
    localStorage.setItem("z_db_cli", JSON.stringify(clientes));
    localStorage.setItem("z_db_ped", JSON.stringify(pedidos));
    localStorage.setItem("z_db_hist", JSON.stringify(historicoVendas));
    localStorage.setItem("z_db_reports", JSON.stringify(relatoriosSalvos));
    localStorage.setItem("z_day_state", diaAberto);
    localStorage.setItem("z_cfg_wa_loja", whatsappDono);
    localStorage.setItem("z_cfg_wa_mot", whatsappEntregador);
    localStorage.setItem("z_lic_start", dataAtivacao);
    localStorage.setItem("z_lic_days", licencaDuracao);
    localStorage.setItem("z_is_demo", isDemo);
    localStorage.setItem("z_id_suffix", idSuffix);
  }, [clientes, pedidos, historicoVendas, relatoriosSalvos, diaAberto, whatsappDono, whatsappEntregador, dataAtivacao, licencaDuracao, isDemo, idSuffix]);

  // ==============================================================================
  // ⌨️ SISTEMA DE ATALHOS E EVENTOS GLOBAIS
  // ==============================================================================

  useEffect(() => {
    const handleGlobalKeys = (e) => {
      if (e.key === "F2" && logado) {
        e.preventDefault();
        setShowF2Modal(true);
      }
      if (mostrarEasterEgg || showF2Modal) {
        if (e.key === "Escape" || e.type === "click") {
          setMostrarEasterEgg(false);
          setShowF2Modal(false);
          setCliquesLogo(0);
        }
      }
    };
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [logado, mostrarEasterEgg, showF2Modal]);

  const executarBackupTotal = () => {
    const backupData = {
      timestamp: new Date().toLocaleString(),
      clientes,
      historicoVendas,
      config: { whatsappDono, whatsappEntregador, dataAtivacao, licencaDuracao, idSuffix }
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData));
    const downloadNode = document.createElement('a');
    downloadNode.setAttribute("href", dataStr);
    downloadNode.setAttribute("download", `ZAPTGO_BACKUP_${new Date().getTime()}.json`);
    document.body.appendChild(downloadNode);
    downloadNode.click();
    downloadNode.remove();
    alert("✅ BACKUP LOCAL CONCLUÍDO COM SUCESSO!");
  };

  // ==============================================================================
  // 🚀 LÓGICA DE NEGÓCIO E COMPORTAMENTO DE STATUS
  // ==============================================================================

  // Mapeamento de cores para os badges de status
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "EM ROTA DE ENTREGA":
        return "bg-blue-600 text-white shadow-blue-900/40";
      case "ENTREGUE":
        return "bg-green-600 text-white shadow-green-900/40";
      case "CANCELADO":
        return "bg-red-600 text-white shadow-red-900/40";
      default:
        return "bg-slate-700 text-white";
    }
  };

  const databaseClientes = useMemo(() => {
    let filtrados = (clientes || []).filter(c => 
      c.nome.toLowerCase().includes(buscaBanco.toLowerCase()) || 
      c.apelido.toLowerCase().includes(buscaBanco.toLowerCase())
    );
    return ordemRecente ? [...filtrados].sort((a, b) => b.id - a.id) : [...filtrados].sort((a, b) => a.nome.localeCompare(b.nome));
  }, [clientes, buscaBanco, ordemRecente]);

  const sugestoesVenda = useMemo(() => {
    if (buscaVenda.length < 1 || clienteVenda) return [];
    return (clientes || []).filter(c => 
      c.nome.toLowerCase().includes(buscaVenda.toLowerCase()) || 
      c.apelido.toLowerCase().includes(buscaVenda.toLowerCase())
    ).slice(0, 5);
  }, [clientes, buscaVenda, clienteVenda]);

  const handleLogin = () => {
    if (usuario === "Vasco" && senha === "8690") {
      setLogado(true); setModoTecnico(true);
    } else if (usuario === "admin" && senha === "2022") {
      const status = checarLicenciamento();
      if (!status.active) {
        setLogado(true); setModoTecnico(false);
      }
    } else {
      alert("Credenciais inválidas.");
    }
  };

  const logout = () => {
    setLogado(false); setModoTecnico(false); setAreaTecnicaLiberada(false);
    setSenhaTecnica(""); setUsuario(""); setSenha("");
  };

  const dispararLogisticaWA = (pedido) => {
    const c = clientes.find((cli) => cli.nome === pedido.cliente) || {};
    const dd = parseDMSToDD(c.coordenadas);
    const idS = pedido.id.toString().slice(-6);
    const telStore = whatsappDono.replace(/\D/g, "");
    const urlMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dd.replace(/\s/g, ""))}`;
    const waLinkOK = `https://api.whatsapp.com/send?phone=${telStore}&text=${encodeURIComponent(`CONFIRMAR_ENTREGUE_${idS}`)}`;
    const waLinkFAIL = `https://api.whatsapp.com/send?phone=${telStore}&text=${encodeURIComponent(`CANCELAR_RETORNO_${idS}`)}`;

    const mensagem = 
`📍 *ROTA DE ENTREGA ZAPTGO*
📦 *Pedido:* #${idS}
👤 *Cliente:* ${pedido.cliente}
🏠 *Endereço:* ${c.endereco || "N/A"}
💳 *Pagamento:* ${pedido.pagamento}
💰 *Total:* R$ ${pedido.total.toFixed(2)}

🗺️ *Link da Localização:*
${urlMaps}

---
Ações do Entregador (Clique para enviar):
👉 ✅ [Confirmar Entrega](${waLinkOK})
👉 ❌ [Informar Retorno/Erro](${waLinkFAIL})
---`;

    window.open(`https://api.whatsapp.com/send?phone=${whatsappEntregador.replace(/\D/g, "")}&text=${encodeURIComponent(mensagem)}`, "_blank");
  };

  // ==============================================================================
  // 📊 MOTOR DE AUDITORIA (ESTABILIZADO - CRASH PROOF)
  // ==============================================================================

  const executarAuditoria = () => {
    if (!filtrosRelatorio.inicio || !filtrosRelatorio.fim) {
      alert("Selecione o intervalo de datas."); return;
    }
    
    // Agregação segura de dados
    const vendasSessao = (historicoVendas || []).flatMap(sessao => sessao.pedidos || []);
    const filtrados = vendasSessao.filter(p => {
      const dataP = p.dataFormatada.split(',')[0].split('/').reverse().join('-');
      return dataP >= filtrosRelatorio.inicio && dataP <= filtrosRelatorio.fim;
    });

    const totalB = filtrados.reduce((acc, cur) => cur.status === "ENTREGUE" ? acc + cur.total : acc, 0);
    
    // Lista sumarizada de itens para o viewport
    const itensSumarizados = filtrados.reduce((acc, p) => {
        if(p.itens) {
            p.itens.forEach(i => {
                acc[i.produto] = (acc[i.produto] || 0) + Number(i.quantidade || 1);
            });
        }
        return acc;
    }, {});

    setResultadoRelatorio({
      qtd: filtrados.length,
      total: totalB,
      inicio: filtrosRelatorio.inicio,
      fim: filtrosRelatorio.fim,
      dataProcessamento: new Date().toLocaleString(),
      itens: itensSumarizados
    });
  };

  const enviarWhatsAppRelatorio = () => {
    if (!resultadoRelatorio) return;
    const msg = `📊 *AUDITORIA ZAPTGO*\n📅 Período: ${resultadoRelatorio.inicio} até ${resultadoRelatorio.fim}\n📦 Entregas Concluídas: ${resultadoRelatorio.qtd}\n💰 Faturamento Bruto: R$ ${resultadoRelatorio.total.toFixed(2)}\n⏰ Gerado em: ${resultadoRelatorio.dataProcessamento}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const salvarSnapshotRelatorio = () => {
    if (!resultadoRelatorio) return;
    setRelatoriosSalvos([resultadoRelatorio, ...relatoriosSalvos]);
    alert("✅ Relatório salvo no histórico local.");
  };

  // ==============================================================================
  // 🖼️ RENDERIZAÇÃO: SEGURANÇA E BYPASS
  // ==============================================================================

  // RECOVERY NODE - VASCO
  if (logado && modoTecnico) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200 p-6 md:p-10 selection:bg-purple-500 flex flex-col">
        <header className="max-w-5xl mx-auto flex justify-between items-center mb-10 border-b border-purple-900/30 pb-6 w-full">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center font-black shadow-lg">V</div>
             <div>
                <h1 className="text-xl font-black text-purple-400 uppercase tracking-tighter italic">Vasco Support Node</h1>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest italic opacity-50">Desktop Integration & Recovery</p>
             </div>
          </div>
          <Button variant="danger" onClick={logout} className="px-6 py-2 text-[10px] uppercase font-black italic">Sair do Recovery</Button>
        </header>

        <main className="max-w-5xl mx-auto space-y-8 flex-1 w-full overflow-y-auto pr-2 custom-scrollbar">
           <Card className="border-purple-600/30 bg-[#0f172a]/90">
              <h2 className="text-2xl font-black text-white italic mb-10 uppercase tracking-tighter">Terminal Suporte Master</h2>
              <div className="space-y-10">
                 <div className="p-8 bg-[#020617] rounded-3xl border border-blue-900/30 shadow-inner">
                    <p className="text-[10px] font-black text-blue-500 mb-6 uppercase tracking-widest">Sincronização de Mensageria</p>
                    <div className="grid md:grid-cols-2 gap-6">
                       <Input label="WhatsApp Central (Loja)" value={whatsappDono} onChange={e => setWhatsappDono(e.target.value)} />
                       <Input label="WhatsApp Logística (Motoboy)" value={whatsappEntregador} onChange={e => setWhatsappEntregador(e.target.value)} />
                    </div>
                 </div>

                 <div className="p-10 bg-[#1e1b4b] rounded-[48px] text-center border-2 border-amber-600/20 shadow-2xl">
                    <p className="text-amber-500 font-bold uppercase tracking-[0.5em] mb-6 text-xs italic">🔐 Nível 2 - Licenciador & Hardware ID</p>
                    {!areaTecnicaLiberada ? (
                       <div className="space-y-4 max-w-sm mx-auto">
                          <Input type="password" placeholder="PASSCODE" value={senhaTecnica} onChange={e => setSenhaTecnica(e.target.value)} className="text-center text-3xl tracking-[1em] font-mono" />
                          <Button variant="warning" className="w-full py-5 uppercase text-xs font-black" onClick={() => { if(senhaTecnica === "36711637") setAreaTecnicaLiberada(true); else alert("NEGADO."); }}>Desbloquear Nível 2</Button>
                       </div>
                    ) : (
                       <div className="space-y-8 animate-in slide-in-from-bottom-5 duration-700">
                          <div className="bg-black/40 p-6 rounded-3xl border border-white/5 text-left shadow-inner">
                             <p className="text-gray-400 text-[10px] font-bold uppercase mb-4 tracking-widest">Identificador do Dispositivo (Suffix)</p>
                             <div className="flex gap-4 items-center">
                                <span className="text-blue-500 font-mono text-xl font-black">ID-</span>
                                <input 
                                  className="bg-transparent border-b-2 border-blue-600 outline-none text-white text-xl font-black tracking-widest w-full font-mono"
                                  value={idSuffix}
                                  onChange={e => setIdSuffix(e.target.value.toUpperCase())}
                                />
                             </div>
                             <p className="text-[8px] text-gray-600 mt-2 uppercase tracking-[0.2em] font-black italic">* Este token mapeia a loja remotamente.</p>
                          </div>
                          
                          <div className="space-y-6 max-w-md mx-auto">
                             <Input label="Manual Data Início" type="date" value={dataAtivacao} onChange={e => setDataAtivacao(e.target.value)} />
                             <Input label="Chave de Validação DRM" placeholder="XXXX-XXXX-XXXX" value={keyDigitada} onChange={e => setKeyDigitada(e.target.value)} />
                             
                             <div className="grid grid-cols-1 gap-2">
                                <Button variant="success" className="py-4 text-[10px] uppercase font-black" onClick={() => {
                                   if(chavesValidas.includes(keyDigitada)) {
                                      setDataAtivacao(new Date().toISOString().split('T')[0]);
                                      setLicencaDuracao(30); setIsDemo(false);
                                      alert("✅ ACESSO 30 DIAS LIBERADOS!"); window.location.reload();
                                   } else alert("CHAVE INVÁLIDA.");
                                }}>Liberar 30 Dias</Button>
                                <Button variant="primary" className="py-4 text-[10px] uppercase font-black" onClick={() => {
                                   if(chavesValidas.includes(keyDigitada)) {
                                      setDataAtivacao(new Date().toISOString().split('T')[0]);
                                      setLicencaDuracao(15); setIsDemo(true);
                                      alert("✅ MODO DEMO ATIVADO!"); window.location.reload();
                                   } else alert("CHAVE INVÁLIDA.");
                                }}>Liberar 15 Dias (DEMO)</Button>
                                <Button variant="purple" className="py-4 text-[10px] uppercase font-black" onClick={() => {
                                   if(chavesValidas.includes(keyDigitada)) {
                                      setDataAtivacao(new Date().toISOString().split('T')[0]);
                                      setLicencaDuracao(5); setIsDemo(false);
                                      alert("✅ MODO TESTE ATIVADO!"); window.location.reload();
                                   } else alert("CHAVE INVÁLIDA.");
                                }}>Liberar 5 Dias (TESTE)</Button>
                             </div>
                             <Button variant="danger" className="w-full py-4 text-[10px] uppercase font-black mt-4 italic shadow-inner" onClick={() => {
                                setDataAtivacao("2000-01-01"); setLicencaDuracao(0);
                                alert("⚠️ ADMIN BLOQUEADO COM SUCESSO."); window.location.reload();
                             }}>Bloquear Sistema Admin</Button>
                          </div>
                       </div>
                    )}
                 </div>

                 <Button variant="danger" className="w-full py-5 text-[10px] uppercase font-black opacity-30 hover:opacity-100 italic transition-all" onClick={() => { if(confirm("⚠️ WIPEOUT TOTAL? Todos os dados de vendas e clientes serão excluídos.")) { localStorage.clear(); window.location.reload(); } }}>Resetar para Padrão de Fábrica</Button>
              </div>
           </Card>
        </main>
      </div>
    );
  }

  // TELA DE BLOQUEIO GLOBAL (LICENÇA EXPIRADA)
  if (lockStatus.active) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 bg-center bg-no-repeat bg-contain" style={{ backgroundImage: "url('/banner.png')" }}></div>
        <Card className="max-w-md border-red-600 border-2 relative z-10 p-10 shadow-[0_0_100px_rgba(220,38,38,0.2)]">
          <h1 className="text-4xl font-black text-red-600 mb-4 uppercase tracking-tighter italic italic">Acesso Bloqueado</h1>
          <p className="text-white font-bold mb-8 leading-relaxed uppercase text-[10px] tracking-[0.2em]">{lockStatus.reason}</p>
          <div className="border-t border-red-900/30 pt-10 mt-10 space-y-4">
             <Input placeholder="USUÁRIO TÉCNICO" value={usuario} onChange={e => setUsuario(e.target.value)} />
             <Input placeholder="SENHA TÉCNICA" type="password" value={senha} onChange={e => setSenha(e.target.value)} />
             <Button variant="danger" className="w-full text-[10px] font-black uppercase py-4" onClick={handleLogin}>Bypass Emergencial</Button>
          </div>
          <div className="text-[9px] text-gray-800 mt-10 font-mono font-black tracking-widest uppercase italic">NODE_HW_BIND: {idSistema}</div>
        </Card>
      </div>
    );
  }

  // TELA DE LOGIN ADMIN PADRÃO
  if (!logado) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 bg-center bg-no-repeat bg-contain" style={{ backgroundImage: "url('/banner.png')" }}></div>
        <Card className="w-full max-w-md border-blue-600/30 relative z-10 shadow-2xl">
          <div className="text-center mb-10">
            <img src="/logo.png" alt="L" className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-blue-600 shadow-2xl transition-transform hover:scale-105" />
            <h1 className="text-4xl font-black text-blue-500 italic tracking-tighter uppercase">ZaptGo</h1>
            <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mt-2 italic opacity-60">Enterprise Logistics Terminal</p>
          </div>
          <div className="space-y-4">
            <Input label="Terminal ID" value={usuario} onChange={e => setUsuario(e.target.value)} />
            <Input label="Passcode Mestre" type="password" value={senha} onChange={e => setSenha(e.target.value)} />
            <Button onClick={handleLogin} className="w-full py-4 text-sm font-black uppercase tracking-widest shadow-blue-900/50 italic">Validar Acesso</Button>
          </div>
        </Card>
      </div>
    );
  }

  // ==============================================================================
  // 🖼️ INTERFACE OPERACIONAL (DASHBOARD ADMIN)
  // ==============================================================================

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-32 relative overflow-hidden flex flex-col">
      {/* BACKGROUND WATERMARK */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03] bg-center bg-no-repeat bg-contain scale-150" style={{ backgroundImage: "url('/banner.png')" }}></div>

      {/* EASTER EGG (JOÃO 14:6) */}
      {mostrarEasterEgg && (
        <div 
          className="fixed inset-0 bg-black/98 z-[1000] flex items-center justify-center p-10 text-center animate-in fade-in duration-500 cursor-pointer"
          onClick={() => { setMostrarEasterEgg(false); setCliquesLogo(0); }}
        >
          <div className="max-w-2xl space-y-8">
            <h2 className="text-5xl md:text-7xl text-yellow-500 font-serif italic leading-snug">"Eu sou o caminho, a verdade e a vida. Ninguém vem ao Pai, a não ser por mim"</h2>
            <p className="text-blue-500 font-bold text-3xl tracking-[0.3em] uppercase">João 14:6</p>
            <p className="text-gray-700 text-[10px] uppercase font-black tracking-widest mt-20 italic animate-pulse">[ Toque em qualquer lugar para sair ]</p>
          </div>
        </div>
      )}

      {/* MODAL F2 - BUSCA RÁPIDA A-Z */}
      {showF2Modal && (
        <div className="fixed inset-0 bg-black/95 z-[900] flex items-center justify-center p-6 animate-in zoom-in-95 duration-200" onClick={() => setShowF2Modal(false)}>
           <Card className="w-full max-w-2xl max-h-[80vh] flex flex-col border-blue-500/30 shadow-[0_0_100px_rgba(59,130,246,0.1)]" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-black uppercase italic text-blue-500 tracking-tighter">Consulta Rápida A-Z (Atalho F2)</h3>
                 <span className="text-[10px] text-gray-600 font-black uppercase">Pressione ESC para fechar</span>
              </div>
              <div className="overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                 {clientes.sort((a,b) => a.nome.localeCompare(b.nome)).map(c => (
                    <div 
                      key={c.codigo || c.id} 
                      className="p-4 bg-slate-900/50 border border-blue-900/20 rounded-2xl flex justify-between items-center hover:bg-blue-600/20 cursor-pointer transition-all group"
                      onClick={() => { setClienteVenda(c); setBuscaVenda(c.nome); setAba("vendas"); setShowF2Modal(false); }}
                    >
                       <div>
                          <p className="font-black text-white uppercase group-hover:text-blue-400 italic">{c.nome}</p>
                          <p className="text-[10px] text-gray-500 font-bold italic tracking-widest opacity-60">Alias: {c.apelido || "---"}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] text-blue-500 font-mono font-black">REG: {c.codigo}</p>
                          <p className="text-[9px] text-gray-600 truncate max-w-[150px] italic">{c.endereco}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </Card>
        </div>
      )}

      {/* MODAL EXIT & BACKUP */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/95 z-[1100] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <Card className="max-w-md text-center border-yellow-600/30 p-10 shadow-[0_0_80px_rgba(234,179,8,0.1)]">
              <div className="text-6xl mb-6">💾</div>
              <h3 className="text-xl font-black mb-4 uppercase italic tracking-tighter text-yellow-500">Proteger Dados & Sair?</h3>
              <p className="text-gray-400 text-xs mb-10 uppercase tracking-widest font-bold leading-relaxed opacity-60">
                 Deseja realizar um backup preventivo das informações de hoje antes de fechar o terminal operacional?
              </p>
              <div className="flex flex-col gap-3">
                 <Button variant="success" className="w-full py-4 uppercase font-black text-[10px] tracking-widest" onClick={executarBackupTotal}>Fazer Backup Completo</Button>
                 <div className="grid grid-cols-2 gap-3">
                    <Button variant="danger" className="py-4 uppercase font-black text-[10px] tracking-widest" onClick={() => window.location.reload()}>Sair Agora</Button>
                    <Button variant="secondary" className="py-4 uppercase font-black text-[10px] tracking-widest" onClick={() => setShowExitConfirm(false)}>Cancelar</Button>
                 </div>
              </div>
           </Card>
        </div>
      )}

      {/* HEADER MASTER */}
      <header className="bg-[#0f172a]/95 backdrop-blur-xl border-b border-blue-900/50 sticky top-0 z-[100] p-4 shadow-2xl">
        {isDemo && (
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 bg-amber-500 text-black px-8 py-1 rounded-b-xl text-[10px] font-black uppercase tracking-widest cursor-pointer shadow-lg animate-pulse"
            onClick={() => alert("Não deixe para amanhã, contrate hoje os serviços da ZaptVitrine para alavancar seus negócios, entre em contato com o suporte.")}
          >
            MODO DEMONSTRAÇÃO ATIVO
          </div>
        )}
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img 
              src="/logo.png" 
              className="w-12 h-12 rounded-full border-2 border-blue-600 cursor-pointer select-none active:scale-90 shadow-lg"
              onClick={() => { if(usuario === 'admin'){ const n = cliquesLogo + 1; setCliquesLogo(n); if(n === 7) setMostrarEasterEgg(true); } }}
              alt="Logo"
            />
            <div>
              <h2 className="text-xl font-black text-white leading-none tracking-tighter uppercase italic tracking-widest">ZaptGo</h2>
              <p className="text-[10px] text-blue-400 font-bold tracking-widest uppercase opacity-70">Operacional v.1.00</p>
            </div>
          </div>
          <div className="text-right flex items-center gap-6">
            <div className="hidden md:block">
               <p className="text-[10px] font-mono text-gray-500 uppercase tracking-tighter font-bold opacity-50 italic text-right">Licença: 16/06/2026 ZaptGO V. 1.00</p>
               <div className="bg-blue-950/50 border border-blue-500/30 px-3 py-1 rounded-full mt-1 inline-block">
                 <span className="text-blue-400 font-black text-[9px] uppercase tracking-widest italic">TERMINAL: {idSistema}</span>
               </div>
            </div>
            <button onClick={() => setShowExitConfirm(true)} className="p-2 bg-red-950/20 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all font-black text-xl shadow-inner">✕</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-10 relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* ABA: FLUXO DE CAIXA (ESTADO ATIVO) */}
        {aba === "caixa" && (
          <div className="grid md:grid-cols-3 gap-8 animate-in fade-in duration-500">
            <Card className="md:col-span-2 border-blue-500/10 shadow-blue-900/10">
              <h3 className="text-xl font-black mb-6 flex items-center gap-3 uppercase italic tracking-tighter text-blue-400">Terminal de Fluxo de Caixa</h3>
              <div className="flex flex-col md:flex-row gap-8 items-center bg-[#020617] p-8 rounded-[32px] border border-blue-900/30 shadow-inner">
                <div className="flex-1 text-center md:text-left">
                  <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1 italic opacity-50">Sincronização Cloud</p>
                  <div className={`text-2xl font-black italic tracking-tighter ${diaAberto ? 'text-green-500' : 'text-red-500'}`}>
                    {diaAberto ? "● TERMINAL ATIVO" : "○ TERMINAL OFF-LINE"}
                  </div>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                  <Button variant="success" onClick={() => setDiaAberto(true)} className="flex-1 px-10 text-[10px] uppercase font-black italic tracking-widest">Abrir Dia</Button>
                  <Button variant="danger" onClick={() => {
                     const pendentes = pedidos.filter(p => p.status !== "ENTREGUE" && p.status !== "CANCELADO");
                     if(pendentes.length > 0) alert("BLOQUEIO: Finalize todos os pedidos antes de arquivar o dia!");
                     else {
                        const total = pedidos.reduce((a, b) => b.status === "ENTREGUE" ? a + b.total : a, 0);
                        setHistoricoVendas([{ id: Date.now(), data: new Date().toLocaleString(), total, pedidos: [...pedidos] }, ...historicoVendas]);
                        setPedidos([]); setDiaAberto(false);
                        alert("✅ Dados de faturamento arquivados com sucesso!");
                     }
                  }} className="flex-1 px-10 text-[10px] uppercase font-black italic tracking-widest">Fechar Dia</Button>
                </div>
              </div>
            </Card>
            <Card className="flex flex-col justify-center text-center border-green-500/20 bg-green-950/5 shadow-green-900/10">
               <p className="text-gray-500 text-[10px] font-black uppercase mb-2 tracking-widest italic opacity-60">Receita Bruta Acumulada</p>
               <h4 className="text-5xl font-black text-green-400 italic tracking-tighter font-mono">
                 R$ {pedidos.reduce((acc, p) => p.status === "ENTREGUE" ? acc + p.total : acc, 0).toFixed(2)}
               </h4>
               <p className="text-[10px] text-gray-600 mt-4 uppercase font-bold tracking-widest italic opacity-40">{pedidos.length} Pedidos Processados</p>
            </Card>
          </div>
        )}

        {/* ABA: LOGÍSTICA / PEDIDOS (COM COLOR-CODING ATUALIZADO) */}
        {aba === "pedidos" && (
          <Card className="border-blue-500/5 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
              <h3 className="text-2xl font-black italic uppercase tracking-tighter text-blue-500 tracking-[0.2em]">Fila de Entrega</h3>
              <div className="flex gap-2 w-full md:w-auto">
                <Button variant="primary" onClick={() => setAba("vendas")} className="flex-1 text-[10px] font-black uppercase tracking-widest shadow-blue-900/50 italic">+ Novo Pedido</Button>
                <Button variant="ghost" onClick={() => setAba("cadastro")} className="flex-1 text-[10px] font-black uppercase tracking-widest shadow-blue-900/50 italic">Cadastrar Cliente</Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-[10px] text-gray-500 uppercase tracking-widest border-b border-blue-900/30 font-black italic opacity-60">
                  <tr>
                    <th className="pb-6 px-2">#ID</th>
                    <th className="pb-6 px-2">Cliente / Alias</th>
                    <th className="pb-6 px-2">Logradouro</th>
                    <th className="pb-6 px-2">Pgto</th>
                    <th className="pb-6 px-2">Total</th>
                    <th className="pb-6 px-2">Status</th>
                    <th className="pb-6 px-2 text-right">Comando</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-900/10">
                  {pedidos.map(p => {
                    const c = (clientes || []).find(item => item.nome === p.cliente) || {};
                    return (
                      <tr key={p.id} className="hover:bg-blue-900/5 transition-all text-xs group">
                        <td className="py-6 px-2 font-mono font-bold text-blue-500 italic opacity-80">#{p.id.toString().slice(-6)}</td>
                        <td className="py-6 px-2 uppercase font-black text-slate-100 italic group-hover:text-blue-400 transition-colors">{p.cliente}</td>
                        <td className="py-6 px-2 truncate max-w-[150px] font-bold text-slate-400 italic opacity-60">{c.endereco || "N/A"}</td>
                        <td className="py-6 px-2 uppercase text-[9px] font-black tracking-tighter opacity-80">{p.pagamento}</td>
                        <td className="py-6 px-2 font-black text-green-400 italic tracking-tighter">R$ {p.total.toFixed(2)}</td>
                        <td className="py-6 px-2">
                           <select 
                             value={p.status}
                             onChange={(e) => setPedidos(pedidos.map(it => it.id === p.id ? {...it, status: e.target.value} : it))}
                             className={`border-0 text-[10px] font-black p-2 rounded-xl outline-none uppercase tracking-tighter shadow-lg transition-all cursor-pointer ${getStatusBadgeStyle(p.status)}`}
                           >
                             <option value="EM ROTA DE ENTREGA" className="bg-[#0f172a]">EM ROTA</option>
                             <option value="ENTREGUE" className="bg-[#0f172a]">ENTREGUE</option>
                             <option value="CANCELADO" className="bg-[#0f172a]">CANCELADO</option>
                           </select>
                        </td>
                        <td className="py-6 px-2 text-right">
                          <Button variant="success" onClick={() => dispararLogisticaWA(p)} className="text-[10px] py-2 px-4 uppercase font-black italic shadow-inner">Dispatch</Button>
                        </td>
                      </tr>
                    )
                  })}
                  {pedidos.length === 0 && (
                    <tr><td colSpan="7" className="py-20 text-center text-gray-700 uppercase font-black tracking-[0.5em] italic opacity-30">Nenhuma entrega ativa no radar</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* ABA: LANÇAMENTO DE VENDAS (FUZZY SEARCH DROPDOWN) */}
        {aba === "vendas" && (
           <div className="grid md:grid-cols-3 gap-8 animate-in slide-in-from-right-5 duration-500">
             <div className="md:col-span-2 space-y-6">
                <Card className="relative overflow-visible">
                  <h3 className="text-xs font-black text-blue-500 uppercase tracking-[0.2em] mb-4 italic">Seletor de Cliente (Fuzzy Match)</h3>
                  <Input 
                    placeholder="Comece a digitar o nome (Auto-suggest ativo)..." 
                    value={buscaVenda} 
                    onChange={e => { setBuscaVenda(e.target.value); setClienteVenda(null); }} 
                  />
                  {sugestoesVenda.length > 0 && (
                    <div className="absolute left-6 right-6 top-[110px] bg-[#020617] border border-blue-900/50 rounded-[24px] z-[200] overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,1)]">
                       {sugestoesVenda.map(c => (
                          <div 
                            key={c.codigo || c.id} 
                            className="p-5 hover:bg-blue-600/30 cursor-pointer border-b border-blue-900/10 flex justify-between items-center group transition-colors"
                            onClick={() => { setClienteVenda(c); setBuscaVenda(c.nome); }}
                          >
                             <span className="font-black text-white uppercase italic group-hover:text-blue-400 transition-colors">{c.nome}</span>
                             <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest opacity-60">Alias: {c.apelido || "---"}</span>
                          </div>
                       ))}
                    </div>
                  )}
                </Card>
                <Card>
                   <h3 className="text-xs font-black text-blue-500 uppercase tracking-[0.2em] mb-4 italic">Inserção de Mercadoria</h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                      <Input placeholder="Produto / SKU" value={vendaInput.produto} onChange={e => setVendaInput({...vendaInput, produto: e.target.value})} />
                      <Input placeholder="Preço Unit" type="number" value={vendaInput.valor} onChange={e => setVendaInput({...vendaInput, valor: e.target.value})} />
                      <Input placeholder="Quantidade" type="number" value={vendaInput.qtd} onChange={e => setVendaInput({...vendaInput, qtd: e.target.value})} />
                   </div>
                   <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-[0.2em] italic" onClick={() => {
                     if (!vendaInput.produto || !vendaInput.valor) return;
                     setItensVenda([...itensVenda, { ...vendaInput, id: Date.now(), total: Number(vendaInput.valor) * Number(vendaInput.qtd || 1) }]);
                     setVendaInput({ produto: "", valor: "", qtd: "" });
                   }}>Lançar Item no Pedido</Button>
                   <div className="mt-8 space-y-3">
                     {itensVenda.map(item => (
                       <div key={item.id} className="flex justify-between items-center bg-blue-950/20 p-5 rounded-3xl border border-blue-900/20">
                         <span className="text-sm font-black uppercase italic tracking-tighter text-slate-100">{item.produto} (x{item.qtd || 1})</span>
                         <div className="flex items-center gap-6">
                            <span className="text-green-500 font-black italic tracking-tighter font-mono">R$ {item.total.toFixed(2)}</span>
                            <button onClick={() => setItensVenda(itensVenda.filter(i => i.id !== item.id))} className="text-red-500 font-bold hover:scale-125 transition-transform text-xl">×</button>
                         </div>
                       </div>
                     ))}
                   </div>
                </Card>
             </div>
             <Card className="flex flex-col h-full border-blue-500/20 shadow-blue-900/10">
                <p className="text-xs font-black text-gray-500 uppercase mb-4 tracking-[0.2em] italic text-center opacity-40">Fechamento de Venda</p>
                <div className="grid grid-cols-2 gap-3 mb-10">
                  {["PIX", "DINHEIRO", "CARTÃO", "PENDENTE"].map(m => (
                    <button key={m} onClick={() => setFormaPagamento(m)} className={`py-6 rounded-[28px] text-[10px] font-black transition-all border ${formaPagamento === m ? 'bg-blue-600 border-white text-white shadow-xl scale-105' : 'bg-slate-900 border-slate-700 text-slate-500 hover:bg-slate-800'}`}>{m}</button>
                  ))}
                </div>
                <div className="mt-auto border-t border-blue-900/30 pt-10 text-center">
                   <p className="text-gray-500 text-[10px] uppercase font-black tracking-[0.3em] mb-4 italic opacity-50">Faturamento Final</p>
                   <h2 className="text-6xl font-black text-green-400 mb-10 italic tracking-tighter font-mono">R$ {itensVenda.reduce((a,b) => a+b.total, 0).toFixed(2)}</h2>
                   <Button variant="success" className="w-full py-6 text-xl font-black uppercase italic tracking-tighter shadow-green-900/40" onClick={() => {
                     if(itensVenda.length === 0 || !formaPagamento) { alert("DADOS INCOMPLETOS: Adicione itens e o método de pagamento."); return; }
                     const novoP = { id: Date.now(), cliente: clienteVenda ? clienteVenda.nome : (buscaVenda || "BALCÃO_AVULSO"), total: itensVenda.reduce((a,b) => a+b.total, 0), pagamento: formaPagamento, status: "EM ROTA DE ENTREGA", dataFormatada: new Date().toLocaleString(), itens: [...itensVenda] };
                     setPedidos([novoP, ...pedidos]); setItensVenda([]); setFormaPagamento(""); setBuscaVenda(""); setAba("pedidos");
                   }}>Despachar Pedido</Button>
                </div>
             </Card>
           </div>
        )}

        {/* ABA: BANCO DE DADOS DE CLIENTES (PERFORMANCE OPTIMIZED) */}
        {aba === "clientes" && (
          <Card className="animate-in fade-in duration-500 shadow-blue-900/5">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
               <h3 className="text-2xl font-black italic uppercase tracking-tighter text-blue-500 tracking-[0.2em]">Diretório de Inteligência</h3>
               <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                  <Input placeholder="Filtrar por nome..." className="max-w-md" value={buscaBanco} onChange={e => setBuscaBanco(e.target.value)} />
                  <Button variant={ordemRecente ? "warning" : "ghost"} className="text-[10px] uppercase font-black tracking-widest px-8" onClick={() => setOrdemRecente(!ordemRecente)}>
                     {ordemRecente ? "Exibindo: Cronológico" : "Ordenar por Alfabeto"}
                  </Button>
               </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {databaseClientes.map(c => (
                 <div key={c.codigo || c.id} className="bg-slate-900/70 p-8 rounded-[40px] border border-blue-900/30 hover:border-blue-500/50 transition-all group shadow-inner relative overflow-hidden">
                    <p className="text-blue-500 font-mono text-[9px] uppercase font-black mb-2 tracking-widest italic opacity-60">REG_SYS: {c.codigo}</p>
                    <h4 className="font-black text-white uppercase text-lg group-hover:text-blue-400 transition-colors truncate italic">{c.nome}</h4>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest italic mb-6 opacity-50">"{c.apelido || "---"}"</p>
                    <div className="space-y-2 text-[10px] text-gray-400 font-bold uppercase mb-8 italic opacity-70">
                        <p className="truncate">🏠 {c.endereco}</p>
                        <p className="text-blue-400 tracking-tighter">📍 REF: {c.referencia || "SEM REFERÊNCIA"}</p>
                    </div>
                    <div className="flex gap-4 mb-8">
                       {c.foto1 && <img src={c.foto1} className="w-20 h-20 object-cover rounded-[20px] border-2 border-blue-900/50 cursor-pointer shadow-2xl hover:scale-110 active:scale-90 transition-all" onClick={() => copiarImagemBinaria(c.foto1)} alt="F1" />}
                       {c.foto2 && <img src={c.foto2} className="w-20 h-20 object-cover rounded-[20px] border-2 border-blue-900/50 cursor-pointer shadow-2xl hover:scale-110 active:scale-90 transition-all" onClick={() => copiarImagemBinaria(c.foto2)} alt="F2" />}
                       {(!c.foto1 && !c.foto2) && <div className="flex-1 h-20 border border-dashed border-gray-800 rounded-[24px] flex items-center justify-center text-[9px] text-gray-700 uppercase font-black italic opacity-40">Sem Mídias Registradas</div>}
                    </div>
                    <div className="flex gap-3">
                       <Button variant="ghost" className="flex-1 text-[10px] py-3 uppercase font-black italic" onClick={() => { setFormCliente(c); setAba("cadastro"); }}>Editar</Button>
                       <Button variant="danger" className="text-[10px] py-3 px-6 italic" onClick={() => { if(confirm("APAGAR REGISTRO?")) setClientes(clientes.filter(i => (i.id || i.codigo) !== (c.id || c.codigo))) }}>×</Button>
                    </div>
                 </div>
               ))}
            </div>
          </Card>
        )}

        {/* ABA: AUDITORIA / RELATÓRIOS (ESTABILIZADA E RECONSTRUÍDA) */}
        {aba === "relatorios" && (
           <div className="space-y-10 animate-in slide-in-from-bottom-5 duration-700 pb-10">
              <Card className="border-blue-500/20">
                 <h3 className="text-xl font-black italic mb-8 uppercase tracking-[0.2em] text-blue-500">Métricas de Auditoria Financeira</h3>
                 <div className="grid md:grid-cols-2 gap-6 mb-10">
                    <Input label="Data Inicial do Ciclo" type="date" value={filtrosRelatorio.inicio} onChange={e => setFiltrosRelatorio({...filtrosRelatorio, inicio: e.target.value})} />
                    <Input label="Data Final do Ciclo" type="date" value={filtrosRelatorio.fim} onChange={e => setFiltrosRelatorio({...filtrosRelatorio, fim: e.target.value})} />
                 </div>
                 <Button className="w-full font-black uppercase tracking-[0.3em] py-5 italic shadow-blue-900/40" onClick={executarAuditoria}>Processar Dados Analíticos</Button>
              </Card>

              {resultadoRelatorio && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                  <Card className="border-blue-500/30 bg-blue-950/10 shadow-inner">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 text-center p-10">
                        <div className="space-y-2">
                          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em] opacity-60 italic">Volume de Entregas</p>
                          <h2 className="text-7xl font-black text-blue-400 italic tracking-tighter font-mono">{resultadoRelatorio.qtd}</h2>
                        </div>
                        <div className="space-y-2">
                          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em] opacity-60 italic">Total em Gaveta</p>
                          <h2 className="text-7xl font-black text-green-400 italic tracking-tighter font-mono">R$ {resultadoRelatorio.total.toFixed(2)}</h2>
                        </div>
                    </div>

                    {/* Viewport de itens vendidos */}
                    <div className="mt-10 border-t border-blue-900/30 pt-8">
                       <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-6 italic">Detalhamento de Saídas por SKU</p>
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {Object.entries(resultadoRelatorio.itens).map(([nome, qtd]) => (
                             <div key={nome} className="bg-slate-900/60 p-4 rounded-2xl border border-blue-900/10 flex justify-between items-center group hover:bg-blue-900/20 transition-all">
                                <span className="text-xs font-black uppercase italic tracking-tighter text-slate-300">{nome}</span>
                                <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg">x{qtd}</span>
                             </div>
                          ))}
                       </div>
                    </div>

                    {/* PAINEL DE AÇÃO DE 3 BOTÕES */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
                       <Button variant="success" className="text-[10px] font-black uppercase tracking-widest py-6 italic shadow-green-900/20" onClick={salvarSnapshotRelatorio}>💾 Salvar</Button>
                       <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest py-6 italic border-blue-500 text-blue-500" onClick={enviarWhatsAppRelatorio}>📱 Compartilhar</Button>
                       <Button variant="danger" className="text-[10px] font-black uppercase tracking-widest py-6 italic shadow-red-900/20" onClick={() => setResultadoRelatorio(null)}>🗑️ Apagar</Button>
                    </div>
                  </Card>
                  
                  {/* Histórico de Auditorias Arquivadas */}
                  {relatoriosSalvos.length > 0 && (
                    <div className="space-y-4">
                       <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6 italic">Arquivamentos Recentes</p>
                       {relatoriosSalvos.slice(0, 5).map((r, i) => (
                          <div key={i} className="bg-slate-900/40 border border-blue-900/10 p-6 rounded-[32px] flex justify-between items-center group hover:bg-slate-900/80 transition-all cursor-default">
                             <div>
                                <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest italic">{r.inicio} a {r.fim}</p>
                                <p className="font-black text-white italic tracking-tighter text-lg mt-1">Líquido: R$ {r.total.toFixed(2)}</p>
                             </div>
                             <div className="text-right">
                                <p className="text-[9px] text-gray-600 font-bold uppercase italic">Sessão Processada</p>
                                <p className="text-[9px] text-gray-700 font-mono mt-1">{r.dataProcessamento}</p>
                             </div>
                          </div>
                       ))}
                    </div>
                  )}
                </div>
              )}
           </div>
        )}

        {/* ABA: CADASTRO DE CLIENTE */}
        {aba === "cadastro" && (
           <Card className="max-w-4xl mx-auto border-blue-500/20 shadow-blue-900/20 animate-in slide-in-from-bottom-5 duration-500">
              <h3 className="text-2xl font-black mb-10 italic uppercase text-blue-400 tracking-tighter tracking-[0.2em]">Registro Central</h3>
              <div className="grid md:grid-cols-2 gap-8 mb-10 text-left">
                 <Input label="Razão Social / Nome Completo" value={formCliente.nome} onChange={e => setFormCliente({...formCliente, nome: e.target.value})} />
                 <Input label="Identificador de Venda / Alias" value={formCliente.apelido} onChange={e => setFormCliente({...formCliente, apelido: e.target.value})} />
                 <Input label="WhatsApp Principal (DDD)" value={formCliente.telefone} onChange={e => setFormCliente({...formCliente, telefone: e.target.value})} />
                 <Input label="Logradouro / Rua / Bairro" value={formCliente.endereco} onChange={e => setFormCliente({...formCliente, endereco: e.target.value})} />
              </div>
              <div className="bg-[#020617] p-8 rounded-[40px] border border-blue-900/30 mb-10 space-y-8 text-left shadow-inner">
                 <Input label="Referência Visual (Landmark)" value={formCliente.referencia} onChange={e => setFormCliente({...formCliente, referencia: e.target.value})} />
                 <div className="space-y-3">
                   <Input label="Mapeamento Geográfico (Graus Decimais ou DMS)" placeholder="Ex: -3.7416, -40.9778" value={formCliente.coordenadas} onChange={e => setFormCliente({...formCliente, coordenadas: e.target.value})} />
                   <p className="text-[9px] text-gray-700 font-black uppercase tracking-widest italic ml-2 opacity-50">* O ZaptGo Engine processa automaticamente DD e DMS para a rota do motorista.</p>
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-8 mb-12">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-gray-500 tracking-[0.3em] text-left block italic opacity-60">Foto Fachada / Exterior</label>
                    <input type="file" className="block w-full text-[10px] text-blue-600 font-black uppercase file:bg-blue-600 file:border-0 file:rounded-xl file:text-white file:px-4 file:py-2 file:mr-4 file:cursor-pointer" onChange={e => {
                       const reader = new FileReader();
                       reader.onload = (ev) => setFormCliente({...formCliente, foto1: ev.target.result});
                       reader.readAsDataURL(e.target.files[0]);
                    }} />
                    {formCliente.foto1 && <img src={formCliente.foto1} className="w-full h-32 rounded-[24px] object-cover border-2 border-blue-600 shadow-2xl" alt="P" />}
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-gray-500 tracking-[0.3em] text-left block italic opacity-60">Foto Referência / Mapa</label>
                    <input type="file" className="block w-full text-[10px] text-blue-600 font-black uppercase file:bg-blue-600 file:border-0 file:rounded-xl file:text-white file:px-4 file:py-2 file:mr-4 file:cursor-pointer" onChange={e => {
                       const reader = new FileReader();
                       reader.onload = (ev) => setFormCliente({...formCliente, foto2: ev.target.result});
                       reader.readAsDataURL(e.target.files[0]);
                    }} />
                    {formCliente.foto2 && <img src={formCliente.foto2} className="w-full h-32 rounded-[24px] object-cover border-2 border-blue-600 shadow-2xl" alt="P" />}
                 </div>
              </div>
              <Button variant="success" className="w-full py-6 text-xl font-black uppercase italic tracking-tighter italic shadow-green-900/40" onClick={() => {
                if (!formCliente.nome || !formCliente.telefone) { alert("⚠️ ERRO: Razão Social e WhatsApp são mandatórios."); return; }
                const dd = parseDMSToDD(formCliente.coordenadas);
                const ident = formCliente.codigo || Date.now();
                const exibe = (clientes || []).find(i => (i.codigo === formCliente.codigo || (i.id && i.id === formCliente.id)));
                if (exibe) {
                   setClientes(clientes.map(i => (i.codigo === formCliente.codigo || i.id === formCliente.id) ? {...formCliente, coordenadas: dd} : i));
                } else {
                   setClientes([...clientes, { ...formCliente, id: Date.now(), coordenadas: dd, codigo: Math.floor(1000 + Math.random() * 9000).toString() }]);
                }
                setAba("clientes"); setFormCliente({ nome: "", apelido: "", telefone: "", endereco: "", referencia: "", coordenadas: "", foto1: "", foto2: "" });
                alert("✅ Registro centralizado e sincronizado com sucesso.");
              }}>Sincronizar no Diretório</Button>
           </Card>
        )}

        {/* ABA: TÉCNICO (VASCO ACCESS - RECOVERY NODE) */}
        {aba === "tecnico" && modoTecnico && (
          <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-700">
            <Card className="border-purple-600/30 bg-[#0f172a]/90 shadow-purple-900/10">
               <h3 className="text-2xl font-black text-purple-400 italic mb-10 uppercase tracking-tighter">Terminal Suporte Crítico (Vasco)</h3>
               <div className="space-y-10">
                  <div className="p-8 bg-[#020617] rounded-[32px] border border-blue-900/30">
                     <p className="text-[10px] font-black text-blue-500 mb-6 uppercase tracking-widest italic opacity-50">Sincronização WhatsApp Gateway</p>
                     <div className="grid md:grid-cols-2 gap-8">
                        <Input label="Central WA Admin" value={whatsappDono} onChange={e => setWhatsappDono(e.target.value)} />
                        <Input label="Logística WA Driver" value={whatsappEntregador} onChange={e => setWhatsappEntregador(e.target.value)} />
                     </div>
                  </div>
                  
                  <div className="p-10 bg-[#1e1b4b] rounded-[48px] text-center border-2 border-amber-600/20 shadow-2xl">
                     <p className="text-amber-500 font-bold uppercase tracking-[0.5em] mb-6 text-xs italic">🔐 Licenciador DRM & Device ID</p>
                     
                     <div className="mb-8 bg-black/40 p-6 rounded-3xl border border-white/5 text-left shadow-inner">
                       <p className="text-gray-500 text-[10px] font-black uppercase mb-4 tracking-widest italic">Digital Store Fingerprint (Editable)</p>
                       <div className="flex gap-4 items-center">
                          <span className="text-blue-500 font-mono text-xl font-black italic">ID-</span>
                          <input 
                            className="bg-transparent border-b-2 border-blue-600 outline-none text-white text-xl font-black tracking-widest w-full font-mono uppercase italic"
                            value={idSuffix}
                            onChange={e => setIdSuffix(e.target.value.toUpperCase())}
                          />
                       </div>
                       <p className="text-[8px] text-gray-700 mt-2 uppercase tracking-[0.2em] font-black italic opacity-40">* Sufixo manual para logs remotos de aluguel.</p>
                     </div>

                     {!areaTecnicaLiberada ? (
                       <div className="space-y-4 max-w-sm mx-auto">
                          <Input type="password" placeholder="ENTER PASSCODE" value={senhaTecnica} onChange={e => setSenhaTecnica(e.target.value)} className="text-center text-3xl tracking-[1em] font-mono shadow-inner" />
                          <Button variant="warning" className="w-full py-5 uppercase text-xs font-black italic shadow-amber-950/40" onClick={() => { if(senhaTecnica === "36711637") setAreaTecnicaLiberada(true); else alert("ACCESS DENIED."); }}>Desbloquear Nível 2</Button>
                       </div>
                    ) : (
                       <div className="space-y-6 max-w-md mx-auto animate-in slide-in-from-bottom-5">
                          <Input label="Ativação Inicial (Manual)" type="date" value={dataAtivacao} onChange={e => setDataAtivacao(e.target.value)} />
                          <Input label="Token de Célula DRM" placeholder="XXXX-XXXX-XXXX" value={keyDigitada} onChange={e => setKeyDigitada(e.target.value)} />
                          <div className="grid grid-cols-1 gap-2">
                             <Button variant="success" className="py-4 text-[10px] uppercase font-black italic shadow-green-950/40" onClick={() => {
                                if(chavesValidas.includes(keyDigitada)) {
                                   setDataAtivacao(new Date().toISOString().split('T')[0]);
                                   setLicencaDuracao(30); setIsDemo(false);
                                   alert("✅ 30 DIAS LIBERADOS!"); window.location.reload();
                                } else alert("TOKEN INVÁLIDO.");
                             }}>Liberar Licença 30 Dias</Button>
                             <Button variant="primary" className="py-4 text-[10px] uppercase font-black italic shadow-blue-950/40" onClick={() => {
                                if(chavesValidas.includes(keyDigitada)) {
                                   setDataAtivacao(new Date().toISOString().split('T')[0]);
                                   setLicencaDuracao(15); setIsDemo(true);
                                   alert("✅ MODO DEMO ATIVADO!"); window.location.reload();
                                } else alert("TOKEN INVÁLIDO.");
                             }}>Ativar Modo Demo (15 Dias)</Button>
                          </div>
                          <Button variant="danger" className="w-full py-4 text-[10px] uppercase font-black mt-4 italic shadow-red-950/40" onClick={() => {
                             setDataAtivacao("2000-01-01"); setLicencaDuracao(0);
                             alert("⚠️ ADMIN BLOQUEADO."); window.location.reload();
                          }}>Invalidar Acesso Admin</Button>
                       </div>
                    )}
                  </div>

                  <Button variant="danger" className="w-full py-5 text-[10px] uppercase font-black opacity-30 hover:opacity-100 transition-all italic tracking-[0.2em]" onClick={() => { if(confirm("⚠️ WIPEOUT TOTAL? Todos os registros, configurações e bancos locais serão destruídos.")) { localStorage.clear(); window.location.reload(); } }}>Executar Limpeza de Fábrica (Wipeout)</Button>
               </div>
            </Card>
          </div>
        )}
      </main>

      {/* DOCK DE NAVEGAÇÃO MASTER (REDUZIDO E OTIMIZADO) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#020617]/98 backdrop-blur-3xl border-t border-blue-900/50 p-4 z-[200] shadow-[0_-15px_60px_rgba(0,0,0,1)]">
         <div className="max-w-5xl mx-auto flex justify-between gap-1.5">
            <button onClick={() => setAba("caixa")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "caixa" ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800'}`}>Caixa</button>
            <button disabled={!diaAberto} onClick={() => setAba("pedidos")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${["pedidos", "vendas", "cadastro"].includes(aba) ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800 disabled:opacity-10'}`}>Logística</button>
            <button onClick={() => setAba("clientes")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "clientes" ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800'}`}>Clientes</button>
            <button onClick={() => setAba("relatorios")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "relatorios" ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-105' : 'text-gray-600 hover:bg-slate-800'}`}>Auditoria</button>
            {modoTecnico && <button onClick={() => setAba("tecnico")} className={`flex-1 py-4 rounded-[20px] text-[9px] font-black tracking-widest transition-all uppercase italic ${aba === "tecnico" ? 'bg-purple-700 text-white shadow-xl shadow-purple-900/50 scale-105' : 'text-purple-900/50 hover:bg-purple-900/10'}`}>Suporte</button>}
            <button onClick={logout} className="px-6 py-4 rounded-[20px] bg-red-950/30 text-red-600 text-[9px] font-black uppercase italic border border-red-900/20 hover:bg-red-600 hover:text-white transition-all shadow-inner">Sair</button>
         </div>
      </nav>

    </div>
  );
}

// ================================================================================
// ZAPTGO ERP V6 - SYSTEM MODULE COMPLETE (STABLE BUILD)
// ================================================================================
