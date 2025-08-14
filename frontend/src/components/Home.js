import React from "react";
import { Link } from "react-router-dom";
import { Users, Settings, UserPlus, BarChart3, TrendingUp, Calendar } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">
                Portal Influenciadores
              </h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link 
                to="/dashboard" 
                className="text-gray-600 hover:text-blue-600 transition-colors flex items-center"
              >
                <TrendingUp className="h-4 w-4 mr-1" />
                Dashboard
              </Link>
              <Link 
                to="/campanhas" 
                className="text-gray-600 hover:text-blue-600 transition-colors flex items-center"
              >
                <Calendar className="h-4 w-4 mr-1" />
                Campanhas
              </Link>
              <Link 
                to="/cadastro" 
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                Cadastro
              </Link>
              <Link 
                to="/influenciadores" 
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                Influenciadores
              </Link>
              <Link 
                to="/configuracao" 
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                Configuração
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
            Plataforma de
            <span className="text-blue-600"> Coleta de Resultados</span>
          </h1>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Sistema completo para coleta e análise de resultados de campanhas de marketing 
            realizadas por influenciadores nas redes sociais.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* Dashboard Card */}
          <Link
            to="/dashboard"
            className="relative group bg-gradient-to-br from-blue-500 to-blue-600 p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow-lg hover:shadow-xl transition-all text-white lg:col-span-2"
          >
            <div>
              <span className="rounded-lg inline-flex p-3 bg-white/20 text-white ring-4 ring-white/10">
                <TrendingUp className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-8">
              <h3 className="text-lg font-medium text-white">
                📊 Dashboard de Resultados
              </h3>
              <p className="mt-2 text-sm text-blue-100">
                Visualize métricas em tempo real, performance por rede social, 
                engagement rates e crescimento de campanhas.
              </p>
            </div>
            <span className="pointer-events-none absolute top-6 right-6 text-white/70 group-hover:text-white/90">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="m11.293 17.293 1.414 1.414L19.414 12l-6.707-6.707-1.414 1.414L15.586 11H6v2h9.586l-4.293 4.293z" />
              </svg>
            </span>
          </Link>

          {/* Campanhas Card */}
          <Link
            to="/campanhas"
            className="relative group bg-gradient-to-br from-purple-500 to-purple-600 p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-purple-500 rounded-lg shadow-lg hover:shadow-xl transition-all text-white"
          >
            <div>
              <span className="rounded-lg inline-flex p-3 bg-white/20 text-white ring-4 ring-white/10">
                <Calendar className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-8">
              <h3 className="text-lg font-medium text-white">
                📅 Campanhas
              </h3>
              <p className="mt-2 text-sm text-purple-100">
                Gerencie campanhas completas, associe influenciadores, 
                acompanhe métricas e controle status.
              </p>
            </div>
            <span className="pointer-events-none absolute top-6 right-6 text-white/70 group-hover:text-white/90">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="m11.293 17.293 1.414 1.414L19.414 12l-6.707-6.707-1.414 1.414L15.586 11H6v2h9.586l-4.293 4.293z" />
              </svg>
            </span>
          </Link>

          {/* Cadastro Card */}
          <Link
            to="/cadastro"
            className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow hover:shadow-md transition-all"
          >
            <div>
              <span className="rounded-lg inline-flex p-3 bg-blue-50 text-blue-600 ring-4 ring-white">
                <UserPlus className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900">
                Cadastro de Influenciadores
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Cadastre influenciadores e escolha a modalidade de coleta de dados: 
                manual ou automática.
              </p>
            </div>
            <span className="pointer-events-none absolute top-6 right-6 text-gray-300 group-hover:text-gray-400">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="m11.293 17.293 1.414 1.414L19.414 12l-6.707-6.707-1.414 1.414L15.586 11H6v2h9.586l-4.293 4.293z" />
              </svg>
            </span>
          </Link>

          {/* Lista Card */}
          <Link
            to="/influenciadores"
            className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow hover:shadow-md transition-all"
          >
            <div>
              <span className="rounded-lg inline-flex p-3 bg-green-50 text-green-600 ring-4 ring-white">
                <Users className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900">
                Lista de Influenciadores
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Visualize todos os influenciadores cadastrados, seus status e 
                modalidades escolhidas.
              </p>
            </div>
            <span className="pointer-events-none absolute top-6 right-6 text-gray-300 group-hover:text-gray-400">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="m11.293 17.293 1.414 1.414L19.414 12l-6.707-6.707-1.414 1.414L15.586 11H6v2h9.586l-4.293 4.293z" />
              </svg>
            </span>
          </Link>

          {/* Configuração Card */}
          <Link
            to="/configuracao"
            className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow hover:shadow-md transition-all"
          >
            <div>
              <span className="rounded-lg inline-flex p-3 bg-purple-50 text-purple-600 ring-4 ring-white">
                <Settings className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900">
                Configuração de Email
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Configure credenciais e personalize facilmente as mensagens 
                enviadas aos influenciadores.
              </p>
            </div>
            <span className="pointer-events-none absolute top-6 right-6 text-gray-300 group-hover:text-gray-400">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="m11.293 17.293 1.414 1.414L19.414 12l-6.707-6.707-1.414 1.414L15.586 11H6v2h9.586l-4.293 4.293z" />
              </svg>
            </span>
          </Link>
        </div>

        {/* Features */}
        <div className="mt-20">
          <div className="lg:text-center">
            <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase">
              Funcionalidades
            </h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Sistema completo de gestão
            </p>
          </div>

          <div className="mt-10">
            <div className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                  <Calendar className="h-6 w-6" />
                </div>
                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">
                  Gerenciamento de Campanhas
                </p>
                <dd className="mt-2 ml-16 text-base text-gray-500">
                  Crie, gerencie e monitore campanhas completas. Associe influenciadores, 
                  defina orçamentos e acompanhe resultados em tempo real.
                </dd>
              </div>

              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                  </svg>
                </div>
                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">
                  Emails Amigáveis
                </p>
                <dd className="mt-2 ml-16 text-base text-gray-500">
                  Interface simples para personalizar emails sem HTML. 
                  Campos estruturados, preview visual e templates prontos.
                </dd>
              </div>

              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">
                  Dashboard Avançado
                </p>
                <dd className="mt-2 ml-16 text-base text-gray-500">
                  Visualize métricas em tempo real, performance por rede social, 
                  engagement rates e crescimento de campanhas.
                </dd>
              </div>

              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">
                  Solução Comercial
                </p>
                <dd className="mt-2 ml-16 text-base text-gray-500">
                  Sistema totalmente adaptável para diferentes clientes, 
                  com personalização completa de marca e comunicação.
                </dd>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">
            Comece Agora
          </h3>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              <TrendingUp className="h-5 w-5 mr-2" />
              Ver Dashboard
            </Link>
            <Link
              to="/campanhas"
              className="inline-flex items-center px-6 py-3 bg-purple-600 text-white font-medium rounded-md hover:bg-purple-700 transition-colors"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Criar Campanha
            </Link>
            <Link
              to="/cadastro"
              className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 transition-colors"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Cadastrar Influenciador
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;