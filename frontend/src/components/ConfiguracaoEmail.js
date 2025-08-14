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
  Code,
  FileText,
  RefreshCw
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
    corpo_manual: '',
    corpo_automatica: '',
    google_drive_folder_id: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingTest, setLoadingTest] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [hasConfig, setHasConfig] = useState(false);
  const [activeTab, setActiveTab] = useState('config'); // config, manual, automatica
  const [placeholders, setPlaceholders] = useState([]);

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
        corpo_manual: response.data.corpo_manual || '',
        corpo_automatica: response.data.corpo_automatica || '',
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
      setLoadingTemplates(true);
      const response = await axios.get(`${API}/email-templates`);
      if (!formData.corpo_manual) {
        setFormData(prev => ({ ...prev, corpo_manual: response.data.manual }));
      }
      if (!formData.corpo_automatica) {
        setFormData(prev => ({ ...prev, corpo_automatica: response.data.automatica }));
      }
      setPlaceholders(response.data.placeholders || []);
    } catch (err) {
      console.error('Erro ao carregar templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  };

  useEffect(() => {
    fetchConfig();
    fetchTemplates();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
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

  const resetToDefault = (type) => {
    if (type === 'manual') {
      fetchTemplates().then(() => {
        const response = axios.get(`${API}/email-templates`).then(res => {
          setFormData(prev => ({ ...prev, corpo_manual: res.data.manual }));
        });
      });
    } else {
      fetchTemplates().then(() => {
        const response = axios.get(`${API}/email-templates`).then(res => {
          setFormData(prev => ({ ...prev, corpo_automatica: res.data.automatica }));
        });
      });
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
              Configuração Avançada de Email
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
                Configurações Básicas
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
                <Code className="h-4 w-4 inline mr-2" />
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
                    Configurações do Sistema de Email
                  </h2>
                  <p className="text-gray-600">
                    Configure as credenciais do Gmail e informações básicas
                  </p>
                </div>

                {/* Dados do Cliente */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Dados do Cliente
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome da Empresa/Cliente *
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
                        Email do Cliente *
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

                {/* Configuração Gmail */}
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
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="email"
                          name="gmail_email"
                          value={formData.gmail_email}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                          placeholder="seu@gmail.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Senha de App do Gmail {hasConfig ? '' : '*'}
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="gmail_password"
                          value={formData.gmail_password}
                          onChange={handleChange}
                          required={!hasConfig}
                          className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                          placeholder={hasConfig ? "Deixe em branco para manter" : "Senha de app (16 caracteres)"}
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

                {/* Assuntos dos Emails */}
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
                        placeholder="Assunto do email para coleta manual"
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
                        placeholder="Assunto do email para coleta automática"
                      />
                    </div>
                  </div>
                </div>

                {/* Google Drive (Opcional) */}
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
                      placeholder="ID da pasta onde estão os vídeos de instrução"
                    />
                    <p className="text-xs text-gray-600 mt-1">
                      O ID está na URL da pasta: drive.google.com/drive/folders/<strong>ID_DA_PASTA</strong>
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
                      📋 Template do Email - Modalidade Manual
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Personalize o conteúdo do email enviado para influenciadores que escolheram coleta manual
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => resetToDefault('manual')}
                    className="flex items-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Resetar
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Corpo do Email (HTML)
                    </label>
                    <textarea
                      name="corpo_manual"
                      value={formData.corpo_manual}
                      onChange={handleChange}
                      rows={25}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                      placeholder="Digite o conteúdo HTML do email..."
                    />
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      📝 Placeholders Disponíveis
                    </h4>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                      {placeholders.map((placeholder, index) => (
                        <div key={index} className="text-xs">
                          <code className="bg-blue-100 px-2 py-1 rounded text-blue-800 font-mono">
                            {placeholder.split(' - ')[0]}
                          </code>
                          <p className="text-gray-600 mt-1">{placeholder.split(' - ')[1]}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h5 className="text-xs font-medium text-yellow-800 mb-2">💡 Dicas:</h5>
                      <ul className="text-xs text-yellow-700 space-y-1">
                        <li>• Use HTML para formatação</li>
                        <li>• Os placeholders serão substituídos automaticamente</li>
                        <li>• Teste sempre antes de usar</li>
                      </ul>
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
                      🔄 Template do Email - Modalidade Automática
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Personalize o conteúdo do email enviado para influenciadores que escolheram coleta automática
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => resetToDefault('automatica')}
                    className="flex items-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Resetar
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Corpo do Email (HTML)
                    </label>
                    <textarea
                      name="corpo_automatica"
                      value={formData.corpo_automatica}
                      onChange={handleChange}
                      rows={25}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 font-mono text-sm"
                      placeholder="Digite o conteúdo HTML do email..."
                    />
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      📝 Placeholders Disponíveis
                    </h4>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                      {placeholders.map((placeholder, index) => (
                        <div key={index} className="text-xs">
                          <code className="bg-green-100 px-2 py-1 rounded text-green-800 font-mono">
                            {placeholder.split(' - ')[0]}
                          </code>
                          <p className="text-gray-600 mt-1">{placeholder.split(' - ')[1]}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h5 className="text-xs font-medium text-yellow-800 mb-2">💡 Dicas:</h5>
                      <ul className="text-xs text-yellow-700 space-y-1">
                        <li>• Use HTML para formatação</li>
                        <li>• Os placeholders serão substituídos automaticamente</li>
                        <li>• Teste sempre antes de usar</li>
                      </ul>
                    </div>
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
              Envie um email de teste para verificar se a configuração está funcionando corretamente.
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