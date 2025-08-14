import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, 
  Calendar,
  Plus, 
  Edit,
  Trash2,
  Play,
  Pause,
  Square,
  Eye,
  Users,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  RefreshCw,
  Filter,
  Search
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Campanhas = () => {
  const [campanhas, setCampanhas] = useState([]);
  const [influenciadores, setInfluenciadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCampanha, setEditingCampanha] = useState(null);
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [busca, setBusca] = useState('');

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    data_inicio: '',
    data_fim: '',
    influenciadores_ids: [],
    objetivo: '',
    hashtags: [],
    orcamento: ''
  });

  const statusOptions = [
    { value: 'rascunho', label: 'Rascunho', color: 'bg-gray-100 text-gray-800' },
    { value: 'ativa', label: 'Ativa', color: 'bg-green-100 text-green-800' },
    { value: 'pausada', label: 'Pausada', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'finalizada', label: 'Finalizada', color: 'bg-blue-100 text-blue-800' }
  ];

  const fetchCampanhas = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/campanhas`);
      setCampanhas(response.data);
    } catch (err) {
      setError('Erro ao carregar campanhas');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInfluenciadores = async () => {
    try {
      const response = await axios.get(`${API}/influenciadores`);
      setInfluenciadores(response.data);
    } catch (err) {
      console.error('Erro ao carregar influenciadores:', err);
    }
  };

  useEffect(() => {
    fetchCampanhas();
    fetchInfluenciadores();
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    if (name === 'hashtags') {
      const hashtags = value.split(',').map(tag => tag.trim()).filter(tag => tag);
      setFormData(prev => ({ ...prev, hashtags }));
    } else if (name === 'influenciadores_ids') {
      const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
      setFormData(prev => ({ ...prev, influenciadores_ids: selectedOptions }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? parseFloat(value) || '' : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Converter datas para ISO format
      const dataToSend = {
        ...formData,
        data_inicio: new Date(formData.data_inicio).toISOString(),
        data_fim: new Date(formData.data_fim).toISOString(),
        orcamento: formData.orcamento ? parseFloat(formData.orcamento) : null
      };

      if (editingCampanha) {
        await axios.put(`${API}/campanhas/${editingCampanha.id}`, dataToSend);
      } else {
        await axios.post(`${API}/campanhas`, dataToSend);
      }
      
      await fetchCampanhas();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao salvar campanha');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (campanhaId, novoStatus) => {
    try {
      await axios.put(`${API}/campanhas/${campanhaId}/status?novo_status=${novoStatus}`);
      await fetchCampanhas();
    } catch (err) {
      setError('Erro ao atualizar status da campanha');
    }
  };

  const handleDelete = async (campanhaId) => {
    if (window.confirm('Tem certeza que deseja excluir esta campanha? Esta ação não pode ser desfeita.')) {
      try {
        await axios.delete(`${API}/campanhas/${campanhaId}`);
        await fetchCampanhas();
      } catch (err) {
        setError('Erro ao excluir campanha');
      }
    }
  };

  const openModal = (campanha = null) => {
    if (campanha) {
      setEditingCampanha(campanha);
      setFormData({
        nome: campanha.nome,
        descricao: campanha.descricao || '',
        data_inicio: campanha.data_inicio ? new Date(campanha.data_inicio).toISOString().slice(0, 16) : '',
        data_fim: campanha.data_fim ? new Date(campanha.data_fim).toISOString().slice(0, 16) : '',
        influenciadores_ids: campanha.influenciadores_ids || [],
        objetivo: campanha.objetivo || '',
        hashtags: campanha.hashtags || [],
        orcamento: campanha.orcamento || ''
      });
    } else {
      setEditingCampanha(null);
      setFormData({
        nome: '',
        descricao: '',
        data_inicio: '',
        data_fim: '',
        influenciadores_ids: [],
        objetivo: '',
        hashtags: [],
        orcamento: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCampanha(null);
    setError('');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ativa':
        return <Play className="h-4 w-4 text-green-500" />;
      case 'pausada':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'finalizada':
        return <Square className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    const statusObj = statusOptions.find(s => s.value === status);
    return statusObj ? statusObj.color : 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatCurrency = (value) => {
    if (!value) return 'Não definido';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const campanhasFiltradas = campanhas.filter(campanha => {
    const matchStatus = filtroStatus === 'todas' || campanha.status === filtroStatus;
    const matchBusca = campanha.nome.toLowerCase().includes(busca.toLowerCase()) ||
                      (campanha.descricao && campanha.descricao.toLowerCase().includes(busca.toLowerCase()));
    return matchStatus && matchBusca;
  });

  if (loading && campanhas.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Carregando campanhas...</p>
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
              <Calendar className="h-6 w-6 mr-2" />
              Gerenciar Campanhas
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchCampanhas}
                className="flex items-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Atualizar
              </button>
              <button
                onClick={() => openModal()}
                className="flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-1" />
                Nova Campanha
              </button>
            </div>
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

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar campanhas..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="todas">Todas</option>
                {statusOptions.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{campanhas.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Play className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ativas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {campanhas.filter(c => c.status === 'ativa').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-gray-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rascunhos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {campanhas.filter(c => c.status === 'rascunho').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Finalizadas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {campanhas.filter(c => c.status === 'finalizada').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Campanhas */}
        {campanhasFiltradas.length === 0 ? (
          <div className="bg-white rounded-lg shadow-xl p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              {busca || filtroStatus !== 'todas' ? 'Nenhuma campanha encontrada' : 'Nenhuma campanha cadastrada'}
            </h3>
            <p className="text-gray-600 mb-6">
              {busca || filtroStatus !== 'todas' 
                ? 'Tente alterar os filtros de busca.' 
                : 'Comece criando sua primeira campanha de marketing.'
              }
            </p>
            {(!busca && filtroStatus === 'todas') && (
              <button
                onClick={() => openModal()}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-5 w-5 mr-2" />
                Criar Primeira Campanha
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campanha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Período
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Influenciadores
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Métricas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Orçamento
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campanhasFiltradas.map((campanha) => (
                    <tr key={campanha.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {campanha.nome}
                          </div>
                          {campanha.descricao && (
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {campanha.descricao}
                            </div>
                          )}
                          {campanha.hashtags && campanha.hashtags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {campanha.hashtags.slice(0, 3).map((tag, index) => (
                                <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                  #{tag}
                                </span>
                              ))}
                              {campanha.hashtags.length > 3 && (
                                <span className="text-xs text-gray-500">+{campanha.hashtags.length - 3}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getStatusIcon(campanha.status)}
                          <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(campanha.status)}`}>
                            {statusOptions.find(s => s.value === campanha.status)?.label || campanha.status}
                          </span>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>📅 {formatDate(campanha.data_inicio)}</div>
                          <div className="text-gray-500">até {formatDate(campanha.data_fim)}</div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm text-gray-900">{campanha.total_influenciadores}</span>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div>📊 {campanha.total_posts} posts</div>
                          <div className="text-gray-500">👁 {campanha.total_visualizacoes.toLocaleString()}</div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(campanha.orcamento)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {/* Status Actions */}
                          {campanha.status === 'rascunho' && (
                            <button
                              onClick={() => handleStatusChange(campanha.id, 'ativa')}
                              className="text-green-600 hover:text-green-900"
                              title="Ativar campanha"
                            >
                              <Play className="h-4 w-4" />
                            </button>
                          )}
                          {campanha.status === 'ativa' && (
                            <button
                              onClick={() => handleStatusChange(campanha.id, 'pausada')}
                              className="text-yellow-600 hover:text-yellow-900"
                              title="Pausar campanha"
                            >
                              <Pause className="h-4 w-4" />
                            </button>
                          )}
                          {campanha.status === 'pausada' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(campanha.id, 'ativa')}
                                className="text-green-600 hover:text-green-900"
                                title="Reativar campanha"
                              >
                                <Play className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleStatusChange(campanha.id, 'finalizada')}
                                className="text-blue-600 hover:text-blue-900"
                                title="Finalizar campanha"
                              >
                                <Square className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          
                          {/* Edit & Delete */}
                          <button
                            onClick={() => openModal(campanha)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Editar campanha"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDelete(campanha.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Excluir campanha"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
              <div className="p-6 border-b">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingCampanha ? 'Editar Campanha' : 'Nova Campanha'}
                </h3>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome da Campanha *
                    </label>
                    <input
                      type="text"
                      name="nome"
                      value={formData.nome}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ex: Lançamento Produto X"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descrição
                    </label>
                    <textarea
                      name="descricao"
                      value={formData.descricao}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Descreva os objetivos e detalhes da campanha..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Data de Início *
                    </label>
                    <input
                      type="datetime-local"
                      name="data_inicio"
                      value={formData.data_inicio}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Data de Fim *
                    </label>
                    <input
                      type="datetime-local"
                      name="data_fim"
                      value={formData.data_fim}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Influenciadores Participantes
                    </label>
                    <select
                      name="influenciadores_ids"
                      multiple
                      value={formData.influenciadores_ids}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      size="4"
                    >
                      {influenciadores.map(influenciador => (
                        <option key={influenciador.id} value={influenciador.id}>
                          {influenciador.nome} ({influenciador.email})
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Segure Ctrl (Windows) ou Cmd (Mac) para selecionar múltiplos influenciadores
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Objetivo da Campanha
                    </label>
                    <input
                      type="text"
                      name="objetivo"
                      value={formData.objetivo}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ex: Aumentar awareness da marca"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Orçamento (R$)
                    </label>
                    <input
                      type="number"
                      name="orcamento"
                      value={formData.orcamento}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hashtags
                    </label>
                    <input
                      type="text"
                      name="hashtags"
                      value={formData.hashtags.join(', ')}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="verao2024, lancamento, novidade (separadas por vírgula)"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-4 pt-4 border-t">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    ) : null}
                    {editingCampanha ? 'Atualizar' : 'Criar'} Campanha
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Campanhas;