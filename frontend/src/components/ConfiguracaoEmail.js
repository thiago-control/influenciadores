import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, 
  Settings, 
  Mail, 
  User,
  Lock,
  TestTube,
  Save,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Info,
  FileText,
  RefreshCw,
  Palette,
  Monitor
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ConfiguracaoEmail = () => {
  const [formData, setFormData] = useState({
    cliente_email: '',
    cliente_nome: '',
    gmail_email: '',
    gmail_password: '',
    assunto_manual: 'Instruções para Coleta de Dados - Campanha de Marketing',
    assunto_automatica: 'Confirmação de Acesso - Campanha de Marketing',
    template_manual: {
      titulo: "Instruções para Coleta Manual de Dados",
      saudacao: "Olá {{NOME_INFLUENCIADOR}}!",
      introducao: "Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing.",
      corpo_principal: "",
      instrucoes: "",
      informacoes_adicionais: "",
      despedida: "Entre em contato conosco se tiver dúvidas: {{EMAIL_CLIENTE}}",
      assinatura: "Equipe {{NOME_CLIENTE}}",
      cor_principal: "#007BFF",
      mostrar_redes_sociais: true,
      incluir_data_cadastro: true
    },
    template_automatica: {
      titulo: "Confirmação de Coleta Automática",
      saudacao: "Olá {{NOME_INFLUENCIADOR}}!",
      introducao: "Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing.",
      corpo_principal: "",
      instrucoes: "",
      informacoes_adicionais: "",
      despedida: "Entre em contato conosco se tiver dúvidas: {{EMAIL_CLIENTE}}",
      assinatura: "Equipe {{NOME_CLIENTE}}",
      cor_principal: "#2196F3",
      mostrar_redes_sociais: true,
      incluir_data_cadastro: true
    },
    google_drive_folder_id: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingTest, setLoadingTest] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [hasConfig, setHasConfig] = useState(false);
  const [activeTab, setActiveTab] = useState('config'); // config, manual, automatica
  const [previewHtml, setPreviewHtml] = useState('');

  const cores = [
    { nome: "Azul", valor: "#2196F3" },
    { nome: "Verde", valor: "#4CAF50" },
    { nome: "Roxo", valor: "#9C27B0" },
    { nome: "Laranja", valor: "#FF9800" },
    { nome: "Vermelho", valor: "#F44336" },
    { nome: "Cinza", valor: "#607D8B" }
  ];

  const fetchConfig = async () => {
    try {
      const response = await axios.get(`${API}/email-config`);
      setFormData({
        cliente_email: response.data.cliente_email,
        cliente_nome: response.data.cliente_nome,
        gmail_email: response.data.gmail_email,
        gmail_password: '', // Por segurança, não mostrar a senha
        assunto_manual: response.data.assunto_manual,
        assunto_automatica: response.data.assunto_automatica,
        template_manual: response.data.template_manual || formData.template_manual,
        template_automatica: response.data.template_automatica || formData.template_automatica,
        google_drive_folder_id: response.data.google_drive_folder_id || ''
      });
      setHasConfig(true);
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Erro ao carregar configuração:', err);
      }
      setHasConfig(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await axios.get(`${API}/email-templates`);
      if (!hasConfig) {
        setFormData(prev => ({
          ...prev,
          template_manual: response.data.manual,
          template_automatica: response.data.automatica
        }));
      }
    } catch (err) {
      console.error('Erro ao carregar templates:', err);
    }
  };

  useEffect(() => {
    fetchConfig();
    fetchTemplates();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [field]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const dataToSend = { ...formData };
      // Se não tem nova senha e já existe config, remover o campo
      if (!dataToSend.gmail_password && hasConfig) {
        delete dataToSend.gmail_password;
      }

      const response = await axios.post(`${API}/email-config`, dataToSend);
      
      if (response.status === 200) {
        setSuccess('Configuração salva com sucesso!');
        setHasConfig(true);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao salvar configuração');
    } finally {
      setLoading(false);
    }
  };

  const handleTestEmail = async () => {
    if (!testEmail) {
      setError('Digite um email para teste');
      return;
    }

    setLoadingTest(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await axios.post(`${API}/test-email?email_destino=${testEmail}`);
      setSuccess(`Email de teste enviado para ${testEmail}!`);
      setTestEmail('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao enviar email de teste');
    } finally {
      setLoadingTest(false);
    }
  };

  const handlePreview = async (modalidade) => {
    setLoadingPreview(true);
    try {
      const template = modalidade === 'manual' ? formData.template_manual : formData.template_automatica;
      const response = await axios.post(`${API}/preview-email`, template, {
        params: { modalidade }
      });
      setPreviewHtml(response.data.html);
    } catch (err) {
      setError('Erro ao gerar preview do email');
    } finally {
      setLoadingPreview(false);
    }
  };

  const resetToDefault = async (type) => {
    try {
      const response = await axios.get(`${API}/email-templates`);
      if (type === 'manual') {
        setFormData(prev => ({ ...prev, template_manual: response.data.manual }));
      } else {
        setFormData(prev => ({ ...prev, template_automatica: response.data.automatica }));
      }
      setSuccess(`Template ${type} resetado com sucesso!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erro ao resetar template');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link 
              to="/"
              className="flex items-center text-gray-600 hover:text-purple-600 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Voltar
            </Link>
            <h1 className="text-xl font-semibold text-gray-900 flex items-center">
              <Settings className="h-6 w-6 mr-2" />
              Configuração de Email
            </h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4 flex items-center">
            <CheckCircle className="h-5 w-5 text-green-400 mr-3" />
            <span className="text-green-700">{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4 flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('config')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'config'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Settings className="h-4 w-4 inline mr-2" />
                Configurações
              </button>
              <button
                onClick={() => setActiveTab('manual')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'manual'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <FileText className="h-4 w-4 inline mr-2" />
                Email Manual
              </button>
              <button
                onClick={() => setActiveTab('automatica')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'automatica'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Palette className="h-4 w-4 inline mr-2" />
                Email Automático
              </button>
            </nav>
          </div>

          <form onSubmit={handleSubmit} className="p-8">
            {/* Tab: Configurações Básicas */}
            {activeTab === 'config' && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Configurações do Sistema
                  </h2>
                  <p className="text-gray-600">
                    Configure as credenciais e informações básicas do sistema
                  </p>
                </div>

                {/* Dados do Cliente */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Dados da Empresa
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome da Empresa *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="text"
                          name="cliente_nome"
                          value={formData.cliente_nome}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                          placeholder="Nome da sua empresa"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email de Contato *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="email"
                          name="cliente_email"
                          value={formData.cliente_email}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                          placeholder="contato@empresa.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Gmail Config */}
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Configuração do Gmail
                  </h3>
                  
                  <div className="mb-4 bg-blue-100 border border-blue-300 rounded-md p-4">
                    <div className="flex items-start">
                      <Info className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">Como configurar:</p>
                        <ol className="list-decimal list-inside space-y-1 text-xs">
                          <li>Ative a autenticação de 2 fatores no Gmail</li>
                          <li>Vá em Conta Google → Segurança → Senhas de app</li>
                          <li>Gere uma senha de app específica para este sistema</li>
                          <li>Use a senha de app (16 caracteres) no campo abaixo</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email do Gmail *
                      </label>
                      <input
                        type="email"
                        name="gmail_email"
                        value={formData.gmail_email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        placeholder="seu@gmail.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Senha de App {hasConfig ? '(opcional)' : '*'}
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="gmail_password"
                          value={formData.gmail_password}
                          onChange={handleChange}
                          required={!hasConfig}
                          className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                          placeholder={hasConfig ? "Deixe em branco para manter" : "Senha de app"}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assuntos */}
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Assuntos dos Emails
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assunto - Modalidade Manual
                      </label>
                      <input
                        type="text"
                        name="assunto_manual"
                        value={formData.assunto_manual}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assunto - Modalidade Automática
                      </label>
                      <input
                        type="text"
                        name="assunto_automatica"
                        value={formData.assunto_automatica}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Google Drive */}
                <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Google Drive (Opcional)
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ID da Pasta do Google Drive
                    </label>
                    <input
                      type="text"
                      name="google_drive_folder_id"
                      value={formData.google_drive_folder_id}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      placeholder="ID da pasta onde estão os vídeos"
                    />
                    <p className="text-xs text-gray-600 mt-1">
                      Encontre o ID na URL: drive.google.com/drive/folders/<strong>ID_DA_PASTA</strong>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Email Manual */}
            {activeTab === 'manual' && (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      📋 Email para Coleta Manual
                    </h3>
                    <p className="text-gray-600">
                      Configure o email enviado para influenciadores que escolheram coleta manual
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handlePreview('manual')}
                      disabled={loadingPreview}
                      className="flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      {loadingPreview ? <Loader2 className="animate-spin h-4 w-4 mr-1" /> : <Monitor className="h-4 w-4 mr-1" />}
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => resetToDefault('manual')}
                      className="flex items-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Resetar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Título do Email
                      </label>
                      <input
                        type="text"
                        name="template_manual.titulo"
                        value={formData.template_manual.titulo}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Saudação
                      </label>
                      <input
                        type="text"
                        name="template_manual.saudacao"
                        value={formData.template_manual.saudacao}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Introdução
                      </label>
                      <textarea
                        name="template_manual.introducao"
                        value={formData.template_manual.introducao}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mensagem Principal
                      </label>
                      <textarea
                        name="template_manual.corpo_principal"
                        value={formData.template_manual.corpo_principal}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Explique o que o influenciador precisa fazer..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Instruções Detalhadas
                      </label>
                      <textarea
                        name="template_manual.instrucoes"
                        value={formData.template_manual.instrucoes}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Instruções passo a passo, links de vídeos, etc..."
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Informações Adicionais
                      </label>
                      <textarea
                        name="template_manual.informacoes_adicionais"
                        value={formData.template_manual.informacoes_adicionais}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Informações extras, dicas, lembretes..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Despedida
                      </label>
                      <input
                        type="text"
                        name="template_manual.despedida"
                        value={formData.template_manual.despedida}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assinatura
                      </label>
                      <input
                        type="text"
                        name="template_manual.assinatura"
                        value={formData.template_manual.assinatura}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cor Principal
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {cores.map((cor) => (
                          <button
                            key={cor.valor}
                            type="button"
                            onClick={() => setFormData(prev => ({
                              ...prev,
                              template_manual: {
                                ...prev.template_manual,
                                cor_principal: cor.valor
                              }
                            }))}
                            className={`w-8 h-8 rounded-full border-2 ${
                              formData.template_manual.cor_principal === cor.valor 
                                ? 'border-gray-800 scale-110' 
                                : 'border-gray-300'
                            } transition-all`}
                            style={{ backgroundColor: cor.valor }}
                            title={cor.nome}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="template_manual.mostrar_redes_sociais"
                          checked={formData.template_manual.mostrar_redes_sociais}
                          onChange={handleChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Mostrar redes sociais cadastradas</span>
                      </label>
                      
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="template_manual.incluir_data_cadastro"
                          checked={formData.template_manual.incluir_data_cadastro}
                          onChange={handleChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Incluir data de cadastro</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Email Automático */}
            {activeTab === 'automatica' && (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      🔄 Email para Coleta Automática
                    </h3>
                    <p className="text-gray-600">
                      Configure o email enviado para influenciadores que escolheram coleta automática
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handlePreview('automatica')}
                      disabled={loadingPreview}
                      className="flex items-center px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      {loadingPreview ? <Loader2 className="animate-spin h-4 w-4 mr-1" /> : <Monitor className="h-4 w-4 mr-1" />}
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => resetToDefault('automatica')}
                      className="flex items-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Resetar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Título do Email
                      </label>
                      <input
                        type="text"
                        name="template_automatica.titulo"
                        value={formData.template_automatica.titulo}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Saudação
                      </label>
                      <input
                        type="text"
                        name="template_automatica.saudacao"
                        value={formData.template_automatica.saudacao}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Introdução
                      </label>
                      <textarea
                        name="template_automatica.introducao"
                        value={formData.template_automatica.introducao}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mensagem Principal
                      </label>
                      <textarea
                        name="template_automatica.corpo_principal"
                        value={formData.template_automatica.corpo_principal}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        placeholder="Explique como funcionará a coleta automática..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Instruções e Políticas
                      </label>
                      <textarea
                        name="template_automatica.instrucoes"
                        value={formData.template_automatica.instrucoes}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        placeholder="Políticas de privacidade, LGPD, segurança..."
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Informações Sobre Coleta
                      </label>
                      <textarea
                        name="template_automatica.informacoes_adicionais"
                        value={formData.template_automatica.informacoes_adicionais}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        placeholder="Quais dados serão coletados, como serão usados..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Despedida
                      </label>
                      <input
                        type="text"
                        name="template_automatica.despedida"
                        value={formData.template_automatica.despedida}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assinatura
                      </label>
                      <input
                        type="text"
                        name="template_automatica.assinatura"
                        value={formData.template_automatica.assinatura}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cor Principal
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {cores.map((cor) => (
                          <button
                            key={cor.valor}
                            type="button"
                            onClick={() => setFormData(prev => ({
                              ...prev,
                              template_automatica: {
                                ...prev.template_automatica,
                                cor_principal: cor.valor
                              }
                            }))}
                            className={`w-8 h-8 rounded-full border-2 ${
                              formData.template_automatica.cor_principal === cor.valor 
                                ? 'border-gray-800 scale-110' 
                                : 'border-gray-300'
                            } transition-all`}
                            style={{ backgroundColor: cor.valor }}
                            title={cor.nome}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="template_automatica.mostrar_redes_sociais"
                          checked={formData.template_automatica.mostrar_redes_sociais}
                          onChange={handleChange}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Mostrar redes sociais cadastradas</span>
                      </label>
                      
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="template_automatica.incluir_data_cadastro"
                          checked={formData.template_automatica.incluir_data_cadastro}
                          onChange={handleChange}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Incluir data de cadastro</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preview Modal */}
            {previewHtml && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-auto">
                  <div className="p-6 border-b flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900">Preview do Email</h3>
                    <button
                      onClick={() => setPreviewHtml('')}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-6">
                    <div 
                      className="border rounded-lg overflow-hidden"
                      dangerouslySetInnerHTML={{ __html: previewHtml }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Botão Salvar - Sempre visível */}
            <div className="border-t pt-8 mt-8">
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-purple-600 text-white font-medium rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5 mr-2" />
                      Salvar Configuração
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Teste de Email */}
          <div className="border-t bg-gray-50 p-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Testar Configuração
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Envie um email de teste para verificar se tudo está funcionando.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Digite seu email para teste"
                />
              </div>
              <button
                type="button"
                onClick={handleTestEmail}
                disabled={loadingTest || !testEmail}
                className="px-6 py-3 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loadingTest ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <TestTube className="h-5 w-5 mr-2" />
                    Testar Email
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ConfiguracaoEmail;