import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  User, 
  Mail, 
  Phone, 
  Instagram, 
  Youtube, 
  Building, 
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { FaTiktok } from "react-icons/fa";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CadastroInfluenciador = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    instagram: '',
    tiktok: '',
    youtube: '',
    modalidade: '',
    empresa: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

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
    
    try {
      // Validações básicas
      if (!formData.nome || !formData.email || !formData.modalidade) {
        throw new Error('Preencha todos os campos obrigatórios');
      }

      // Verificar se pelo menos uma rede social foi informada
      if (!formData.instagram && !formData.tiktok && !formData.youtube) {
        throw new Error('Informe pelo menos uma rede social');
      }

      const response = await axios.post(`${API}/influenciadores`, formData);
      
      if (response.status === 200) {
        setSuccess(true);
        // Resetar formulário após 3 segundos
        setTimeout(() => {
          setFormData({
            nome: '',
            email: '',
            telefone: '',
            instagram: '',
            tiktok: '',
            youtube: '',
            modalidade: '',
            empresa: ''
          });
          setSuccess(false);
        }, 5000);
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Erro ao cadastrar influenciador');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Cadastro Realizado!
          </h2>
          <p className="text-gray-600 mb-6">
            Influenciador cadastrado com sucesso! Em breve você receberá um email 
            com as instruções conforme a modalidade escolhida.
          </p>
          <div className="space-y-3">
            <Link
              to="/cadastro"
              onClick={() => window.location.reload()}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors inline-block"
            >
              Cadastrar Outro
            </Link>
            <Link
              to="/influenciadores"
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors inline-block"
            >
              Ver Lista
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link 
              to="/"
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Voltar
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">
              Cadastro de Influenciador
            </h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Cadastrar Novo Influenciador
            </h2>
            <p className="text-gray-600">
              Preencha os dados abaixo para começar a coletar os resultados das campanhas
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Dados Pessoais */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Dados Pessoais
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Completo *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="nome"
                      value={formData.nome}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Seu nome completo"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="seu@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      name="telefone"
                      value={formData.telefone}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Empresa/Marca
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="empresa"
                      value={formData.empresa}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Nome da sua empresa"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Redes Sociais */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Redes Sociais
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Informe pelo menos uma rede social onde realiza campanhas
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instagram
                  </label>
                  <div className="relative">
                    <Instagram className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="instagram"
                      value={formData.instagram}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="@seuusuario"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    TikTok
                  </label>
                  <div className="relative">
                    <FaTiktok className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="tiktok"
                      value={formData.tiktok}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="@seuusuario"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    YouTube
                  </label>
                  <div className="relative">
                    <Youtube className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="youtube"
                      value={formData.youtube}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Nome do canal ou URL"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modalidade */}
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Modalidade de Coleta *
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Escolha como deseja compartilhar os dados das suas campanhas
              </p>

              <div className="space-y-4">
                <label className="relative flex items-start p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-white transition-colors">
                  <input
                    type="radio"
                    name="modalidade"
                    value="manual"
                    checked={formData.modalidade === 'manual'}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">
                      📋 Coleta Manual
                    </div>
                    <div className="text-sm text-gray-500">
                      Você receberá instruções por email sobre como baixar e enviar 
                      os dados de cada rede social. Inclui vídeos explicativos.
                    </div>
                  </div>
                </label>

                <label className="relative flex items-start p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-white transition-colors">
                  <input
                    type="radio"
                    name="modalidade"
                    value="automatica"
                    checked={formData.modalidade === 'automatica'}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">
                      🔄 Coleta Automática
                    </div>
                    <div className="text-sm text-gray-500">
                      Nossa equipe coletará automaticamente os dados públicos de suas 
                      redes sociais durante o período da campanha.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    Cadastrando...
                  </>
                ) : (
                  'Cadastrar Influenciador'
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CadastroInfluenciador;