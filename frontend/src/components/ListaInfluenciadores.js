import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, 
  Users, 
  Mail, 
  Phone, 
  Instagram, 
  Youtube,
  Building,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  RefreshCw
} from "lucide-react";
import { FaTiktok } from "react-icons/fa";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ListaInfluenciadores = () => {
  const [influenciadores, setInfluenciadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchInfluenciadores = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/influenciadores`);
      setInfluenciadores(response.data);
    } catch (err) {
      setError('Erro ao carregar influenciadores');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfluenciadores();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ativo':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pendente':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'inativo':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'ativo':
        return 'Ativo';
      case 'pendente':
        return 'Pendente';
      case 'inativo':
        return 'Inativo';
      default:
        return 'Desconhecido';
    }
  };

  const getModalidadeBadge = (modalidade) => {
    if (modalidade === 'manual') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          📋 Manual
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        🔄 Automática
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Carregando influenciadores...</p>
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
            <h1 className="text-xl font-semibold text-gray-900 flex items-center">
              <Users className="h-6 w-6 mr-2" />
              Lista de Influenciadores
            </h1>
            <button
              onClick={fetchInfluenciadores}
              className="flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Atualizar
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4 flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{influenciadores.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ativos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {influenciadores.filter(inf => inf.status === 'ativo').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {influenciadores.filter(inf => inf.status === 'pendente').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                🔄
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Automáticas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {influenciadores.filter(inf => inf.modalidade === 'automatica').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista */}
        {influenciadores.length === 0 ? (
          <div className="bg-white rounded-lg shadow-xl p-12 text-center">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              Nenhum influenciador cadastrado
            </h3>
            <p className="text-gray-600 mb-6">
              Comece cadastrando o primeiro influenciador para começar a coletar dados de campanhas.
            </p>
            <Link
              to="/cadastro"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              Cadastrar Primeiro Influenciador
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h2 className="text-lg font-medium text-gray-900">
                Influenciadores Cadastrados ({influenciadores.length})
              </h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Influenciador
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contato
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Redes Sociais
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Modalidade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cadastro
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {influenciadores.map((influenciador) => (
                    <tr key={influenciador.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {influenciador.nome}
                          </div>
                          {influenciador.empresa && (
                            <div className="text-sm text-gray-500 flex items-center mt-1">
                              <Building className="h-3 w-3 mr-1" />
                              {influenciador.empresa}
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="text-sm text-gray-900 flex items-center">
                            <Mail className="h-3 w-3 mr-1 text-gray-400" />
                            {influenciador.email}
                          </div>
                          {influenciador.telefone && (
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="h-3 w-3 mr-1 text-gray-400" />
                              {influenciador.telefone}
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {influenciador.instagram && (
                            <span className="inline-flex items-center text-xs text-pink-700 bg-pink-100 rounded-full px-2 py-1">
                              <Instagram className="h-3 w-3 mr-1" />
                              @{influenciador.instagram}
                            </span>
                          )}
                          {influenciador.tiktok && (
                            <span className="inline-flex items-center text-xs text-gray-700 bg-gray-100 rounded-full px-2 py-1">
                              <FaTiktok className="h-3 w-3 mr-1" />
                              @{influenciador.tiktok}
                            </span>
                          )}
                          {influenciador.youtube && (
                            <span className="inline-flex items-center text-xs text-red-700 bg-red-100 rounded-full px-2 py-1">
                              <Youtube className="h-3 w-3 mr-1" />
                              YouTube
                            </span>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getModalidadeBadge(influenciador.modalidade)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getStatusIcon(influenciador.status)}
                          <span className="ml-2 text-sm text-gray-900">
                            {getStatusText(influenciador.status)}
                          </span>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(influenciador.data_cadastro)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex justify-center">
          <Link
            to="/cadastro"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Cadastrar Novo Influenciador
          </Link>
        </div>
      </main>
    </div>
  );
};

export default ListaInfluenciadores;