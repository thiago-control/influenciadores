import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CadastroInfluenciador from "./components/CadastroInfluenciador";
import ListaInfluenciadores from "./components/ListaInfluenciadores";
import ConfiguracaoEmail from "./components/ConfiguracaoEmail";
import Dashboard from "./components/Dashboard";
import Campanhas from "./components/Campanhas";
import Home from "./components/Home";

function App() {
  return (
    <div className="App min-h-screen bg-gray-50">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cadastro" element={<CadastroInfluenciador />} />
          <Route path="/influenciadores" element={<ListaInfluenciadores />} />
          <Route path="/configuracao" element={<ConfiguracaoEmail />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/campanhas" element={<Campanhas />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;