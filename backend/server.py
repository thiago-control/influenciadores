from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from enum import Enum
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Portal Influenciadores", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class ModalidadeEnum(str, Enum):
    MANUAL = "manual"
    AUTOMATICA = "automatica"

class StatusEnum(str, Enum):
    ATIVO = "ativo"
    INATIVO = "inativo"
    PENDENTE = "pendente"

class StatusCampanhaEnum(str, Enum):
    ATIVA = "ativa"
    PAUSADA = "pausada"
    FINALIZADA = "finalizada"
    RASCUNHO = "rascunho"

# Models
class InfluenciadorCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    telefone: Optional[str] = Field(None, max_length=20)
    instagram: Optional[str] = Field(None, max_length=100)
    tiktok: Optional[str] = Field(None, max_length=100)
    youtube: Optional[str] = Field(None, max_length=100)
    modalidade: ModalidadeEnum
    empresa: Optional[str] = Field(None, max_length=100)

class Influenciador(InfluenciadorCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: StatusEnum = StatusEnum.PENDENTE
    data_cadastro: datetime = Field(default_factory=datetime.utcnow)
    data_ultima_atualizacao: datetime = Field(default_factory=datetime.utcnow)

# Email Template Estruturado
class EmailTemplate(BaseModel):
    titulo: str = "Bem-vindo ao nosso sistema!"
    saudacao: str = "Olá {{NOME_INFLUENCIADOR}}!"
    introducao: str = "Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing."
    corpo_principal: str = ""
    instrucoes: str = ""
    informacoes_adicionais: str = ""
    despedida: str = "Entre em contato conosco se tiver dúvidas: {{EMAIL_CLIENTE}}"
    assinatura: str = "Equipe {{NOME_CLIENTE}}"
    cor_principal: str = "#2196F3"  # Azul
    mostrar_redes_sociais: bool = True
    incluir_data_cadastro: bool = True

class EmailConfig(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    cliente_email: EmailStr
    cliente_nome: str
    gmail_email: EmailStr
    gmail_password: str  # App password do Gmail
    assunto_manual: str = "Instruções para Coleta de Dados - Campanha de Marketing"
    assunto_automatica: str = "Confirmação de Acesso - Campanha de Marketing"
    # Templates estruturados ao invés de HTML
    template_manual: EmailTemplate = Field(default_factory=EmailTemplate)
    template_automatica: EmailTemplate = Field(default_factory=EmailTemplate)
    google_drive_folder_id: Optional[str] = None
    ativo: bool = True
    data_criacao: datetime = Field(default_factory=datetime.utcnow)

class EmailConfigCreate(BaseModel):
    cliente_email: EmailStr
    cliente_nome: str
    gmail_email: EmailStr
    gmail_password: str
    assunto_manual: Optional[str] = None
    assunto_automatica: Optional[str] = None
    template_manual: Optional[EmailTemplate] = None
    template_automatica: Optional[EmailTemplate] = None
    google_drive_folder_id: Optional[str] = None

class CampanhaCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100)
    descricao: Optional[str] = Field(None, max_length=500)
    data_inicio: datetime
    data_fim: datetime
    influenciadores_ids: List[str] = []
    objetivo: Optional[str] = Field(None, max_length=200)
    hashtags: Optional[List[str]] = []
    orcamento: Optional[float] = None

class Campanha(CampanhaCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: StatusCampanhaEnum = StatusCampanhaEnum.RASCUNHO
    data_criacao: datetime = Field(default_factory=datetime.utcnow)
    data_ultima_atualizacao: datetime = Field(default_factory=datetime.utcnow)
    total_influenciadores: int = 0
    total_posts: int = 0
    total_visualizacoes: int = 0
    total_curtidas: int = 0
    total_comentarios: int = 0
    total_compartilhamentos: int = 0

class ResultadoCampanhaCreate(BaseModel):
    campanha_id: str
    influenciador_id: str
    rede_social: str  # instagram, tiktok, youtube
    tipo_conteudo: str  # post, story, video, reel
    url_post: Optional[str] = None
    visualizacoes: int = 0
    curtidas: int = 0
    comentarios: int = 0
    compartilhamentos: int = 0
    alcance: int = 0
    impressoes: int = 0
    engagement_rate: float = 0.0
    data_publicacao: datetime
    hashtags_utilizadas: Optional[List[str]] = []

class ResultadoCampanha(ResultadoCampanhaCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    data_registro: datetime = Field(default_factory=datetime.utcnow)

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class DashboardStats(BaseModel):
    total_influenciadores: int
    total_campanhas: int
    campanhas_ativas: int
    total_posts: int
    total_visualizacoes: int
    total_curtidas: int
    total_comentarios: int
    engagement_medio: float
    crescimento_influenciadores: float  # % crescimento vs mês anterior
    top_influenciadores: List[Dict[str, Any]]
    ultimas_campanhas: List[Dict[str, Any]]
    metricas_por_rede: Dict[str, Dict[str, int]]

# Email Service
class EmailService:
    @staticmethod
    async def get_email_config():
        config = await db.email_config.find_one({"ativo": True})
        if not config:
            raise HTTPException(status_code=404, detail="Configuração de email não encontrada")
        return EmailConfig(**config)
    
    @staticmethod
    def get_default_manual_template():
        return EmailTemplate(
            titulo="Instruções para Coleta Manual de Dados",
            introducao="Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing.",
            corpo_principal="Você escolheu a modalidade de coleta manual. Durante o período da campanha, você deverá coletar manualmente os dados de suas redes sociais e nos enviar conforme as instruções.",
            instrucoes="""Preparamos vídeos explicativos para cada rede social:
• Instagram: Como extrair dados de stories, posts e insights
• TikTok: Como acessar analytics e métricas  
• YouTube: Como baixar relatórios do YouTube Studio

Os links dos vídeos serão enviados em breve.""",
            informacoes_adicionais="Durante o período da campanha, nossa equipe entrará em contato para orientá-lo sobre o processo de coleta e envio dos dados.",
            cor_principal="#007BFF"
        )

    @staticmethod
    def get_default_automatic_template():
        return EmailTemplate(
            titulo="Confirmação de Coleta Automática",
            introducao="Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing.",
            corpo_principal="Você escolheu a modalidade de coleta automática. Durante o período de vigência da campanha, nossa equipe técnica terá acesso aos dados públicos de suas redes sociais para coleta automática de métricas.",
            instrucoes="""Privacidade e Segurança:
• Coletamos apenas dados públicos e métricas de performance
• Não temos acesso a dados pessoais ou privados
• Todos os dados são tratados conforme LGPD
• Você pode cancelar a qualquer momento""",
            informacoes_adicionais="""Dados Coletados:
• Número de visualizações, curtidas e comentários
• Alcance e impressões dos posts
• Engagement rate
• Crescimento de seguidores durante a campanha""",
            cor_principal="#2196F3"
        )

    @staticmethod
    def template_to_html(template: EmailTemplate, influenciador: Influenciador, config: EmailConfig) -> str:
        # Preparar redes sociais
        redes_html = ""
        if template.mostrar_redes_sociais:
            if influenciador.instagram:
                redes_html += f'<p><strong>Instagram:</strong> @{influenciador.instagram}</p>'
            if influenciador.tiktok:
                redes_html += f'<p><strong>TikTok:</strong> @{influenciador.tiktok}</p>'
            if influenciador.youtube:
                redes_html += f'<p><strong>YouTube:</strong> {influenciador.youtube}</p>'
        
        # Data de cadastro
        data_cadastro_html = ""
        if template.incluir_data_cadastro:
            data_cadastro_html = f"<p style=\"font-size: 12px; color: #666;\">Data de cadastro: {influenciador.data_cadastro.strftime('%d/%m/%Y %H:%M')}</p>"
        
        # Substituir placeholders
        def replace_placeholders(text: str) -> str:
            text = text.replace("{{NOME_INFLUENCIADOR}}", influenciador.nome)
            text = text.replace("{{EMAIL_CLIENTE}}", config.cliente_email)
            text = text.replace("{{NOME_CLIENTE}}", config.cliente_nome)
            return text
        
        # Converter instruções e informações em HTML com quebras de linha
        instrucoes_html = replace_placeholders(template.instrucoes).replace('\n', '<br>')
        informacoes_html = replace_placeholders(template.informacoes_adicionais).replace('\n', '<br>')
        
        html_template = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background-color: {template.cor_principal}; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                    <h1 style="margin: 0; font-size: 24px;">{replace_placeholders(template.titulo)}</h1>
                </div>
                
                <div style="background-color: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;">
                    <h2 style="color: {template.cor_principal}; margin-top: 0;">{replace_placeholders(template.saudacao)}</h2>
                    
                    <p style="margin-bottom: 20px;">{replace_placeholders(template.introducao)}</p>
                    
                    <div style="background-color: #f8f9fa; padding: 20px; border-left: 4px solid {template.cor_principal}; margin: 20px 0;">
                        <p style="margin: 0;"><strong>{replace_placeholders(template.corpo_principal)}</strong></p>
                    </div>
                    
                    {f'''
                    <div style="background-color: #fff3cd; padding: 20px; border: 1px solid #ffeaa7; border-radius: 5px; margin: 20px 0;">
                        <h4 style="margin-top: 0; color: #856404;">📋 Instruções:</h4>
                        <p style="margin-bottom: 0;">{instrucoes_html}</p>
                    </div>
                    ''' if template.instrucoes else ''}
                    
                    {f'''
                    <div style="background-color: #e8f5e8; padding: 20px; border-radius: 5px; margin: 20px 0;">
                        <h4 style="margin-top: 0; color: #2d5a2d;">📱 Suas Redes Cadastradas:</h4>
                        {redes_html if redes_html else '<p>Nenhuma rede social cadastrada.</p>'}
                    </div>
                    ''' if template.mostrar_redes_sociais else ''}
                    
                    {f'''
                    <div style="background-color: #f0f0f0; padding: 20px; border-radius: 5px; margin: 20px 0;">
                        <h4 style="margin-top: 0;">ℹ️ Informações Adicionais:</h4>
                        <p style="margin-bottom: 0;">{informacoes_html}</p>
                    </div>
                    ''' if template.informacoes_adicionais else ''}
                    
                    <p style="margin-top: 30px;">
                        <strong>💬 {replace_placeholders(template.despedida)}</strong>
                    </p>
                    
                    <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
                    <p style="font-size: 14px; color: #666; text-align: center;">
                        {replace_placeholders(template.assinatura)}<br>
                        {data_cadastro_html}
                    </p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return html_template

    @staticmethod
    def create_email_content(influenciador: Influenciador, config: EmailConfig) -> str:
        if influenciador.modalidade == ModalidadeEnum.MANUAL:
            template = config.template_manual
        else:
            template = config.template_automatica
        
        return EmailService.template_to_html(template, influenciador, config)

    @staticmethod
    async def send_email(to_email: str, subject: str, html_content: str):
        try:
            config = await EmailService.get_email_config()
            
            # Configurar o servidor SMTP do Gmail
            smtp_server = "smtp.gmail.com"
            smtp_port = 587
            
            # Criar mensagem
            msg = MIMEMultipart('alternative')
            msg['From'] = f"{config.cliente_nome} <{config.gmail_email}>"
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Adicionar conteúdo HTML
            html_part = MIMEText(html_content, 'html')
            msg.attach(html_part)
            
            # Enviar email
            server = smtplib.SMTP(smtp_server, smtp_port)
            server.starttls()
            server.login(config.gmail_email, config.gmail_password)
            server.send_message(msg)
            server.quit()
            
            logger.info(f"Email enviado com sucesso para {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Erro ao enviar email para {to_email}: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Erro ao enviar email: {str(e)}")

# Background task para envio de email
async def send_welcome_email(influenciador_data: dict):
    try:
        influenciador = Influenciador(**influenciador_data)
        config = await EmailService.get_email_config()
        
        if influenciador.modalidade == ModalidadeEnum.MANUAL:
            subject = config.assunto_manual
        else:
            subject = config.assunto_automatica
        
        content = EmailService.create_email_content(influenciador, config)
        
        await EmailService.send_email(influenciador.email, subject, content)
        
        # Atualizar status do influenciador para ativo
        await db.influenciadores.update_one(
            {"id": influenciador.id},
            {"$set": {"status": StatusEnum.ATIVO, "data_ultima_atualizacao": datetime.utcnow()}}
        )
        
    except Exception as e:
        logger.error(f"Erro no envio de email em background: {str(e)}")

# Função para gerar dados mock do dashboard
async def generate_mock_dashboard_data():
    # Contar dados reais
    total_influenciadores = await db.influenciadores.count_documents({})
    total_campanhas = await db.campanhas.count_documents({})
    campanhas_ativas = await db.campanhas.count_documents({"status": "ativa"})
    
    # Dados mock para demonstração
    mock_data = {
        "total_influenciadores": total_influenciadores,
        "total_campanhas": max(total_campanhas, 5),  # Pelo menos 5 para demo
        "campanhas_ativas": max(campanhas_ativas, 2),  # Pelo menos 2 ativas
        "total_posts": random.randint(150, 300),
        "total_visualizacoes": random.randint(50000, 150000),
        "total_curtidas": random.randint(8000, 25000),
        "total_comentarios": random.randint(1200, 3500),
        "engagement_medio": round(random.uniform(3.5, 8.5), 2),
        "crescimento_influenciadores": round(random.uniform(15, 35), 1),
        "top_influenciadores": [
            {"nome": "Ana Silva", "seguidores": "125K", "engagement": "7.2%", "posts": 15},
            {"nome": "Carlos Santos", "seguidores": "89K", "engagement": "6.8%", "posts": 12},
            {"nome": "Marina Costa", "seguidores": "67K", "engagement": "8.1%", "posts": 10},
            {"nome": "João Ferreira", "seguidores": "54K", "engagement": "5.9%", "posts": 8},
            {"nome": "Lucia Oliveira", "seguidores": "43K", "engagement": "6.5%", "posts": 7}
        ],
        "ultimas_campanhas": [
            {"nome": "Lançamento Verão 2024", "status": "ativa", "influenciadores": 12, "posts": 45},
            {"nome": "Black Friday 2024", "status": "finalizada", "influenciadores": 8, "posts": 32},
            {"nome": "Natal Premium", "status": "ativa", "influenciadores": 15, "posts": 28},
            {"nome": "Promoção Carnaval", "status": "pausada", "influenciadores": 6, "posts": 18},
            {"nome": "Volta às Aulas", "status": "finalizada", "influenciadores": 10, "posts": 35}
        ],
        "metricas_por_rede": {
            "instagram": {"posts": random.randint(80, 150), "visualizacoes": random.randint(30000, 70000), "curtidas": random.randint(5000, 15000)},
            "tiktok": {"posts": random.randint(50, 100), "visualizacoes": random.randint(15000, 45000), "curtidas": random.randint(2000, 8000)},
            "youtube": {"posts": random.randint(20, 60), "visualizacoes": random.randint(8000, 25000), "curtidas": random.randint(800, 2500)}
        }
    }
    
    return mock_data

# Routes
@api_router.get("/")
async def root():
    return {"message": "Portal Influenciadores API", "version": "1.0.0"}

@api_router.post("/influenciadores", response_model=Influenciador)
async def criar_influenciador(
    influenciador_data: InfluenciadorCreate, 
    background_tasks: BackgroundTasks
):
    # Verificar se email já existe
    existing = await db.influenciadores.find_one({"email": influenciador_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email já cadastrado")
    
    # Criar influenciador
    influenciador = Influenciador(**influenciador_data.dict())
    
    # Inserir no banco
    await db.influenciadores.insert_one(influenciador.dict())
    
    # Agendar envio de email em background
    background_tasks.add_task(send_welcome_email, influenciador.dict())
    
    return influenciador

@api_router.get("/influenciadores", response_model=List[Influenciador])
async def listar_influenciadores():
    influenciadores = await db.influenciadores.find().sort("data_cadastro", -1).to_list(1000)
    return [Influenciador(**inf) for inf in influenciadores]

@api_router.get("/influenciadores/{influenciador_id}", response_model=Influenciador)
async def obter_influenciador(influenciador_id: str):
    influenciador = await db.influenciadores.find_one({"id": influenciador_id})
    if not influenciador:
        raise HTTPException(status_code=404, detail="Influenciador não encontrado")
    return Influenciador(**influenciador)

@api_router.post("/email-config", response_model=EmailConfig)
async def criar_config_email(config_data: EmailConfigCreate):
    # Desativar configs anteriores
    await db.email_config.update_many({}, {"$set": {"ativo": False}})
    
    # Usar templates padrão se não fornecidos
    config_dict = config_data.dict()
    if not config_dict.get("template_manual"):
        config_dict["template_manual"] = EmailService.get_default_manual_template().dict()
    if not config_dict.get("template_automatica"):
        config_dict["template_automatica"] = EmailService.get_default_automatic_template().dict()
    
    # Criar nova configuração
    config = EmailConfig(**config_dict)
    await db.email_config.insert_one(config.dict())
    
    return config

@api_router.get("/email-config", response_model=EmailConfig)
async def obter_config_email():
    return await EmailService.get_email_config()

@api_router.get("/email-templates")
async def obter_templates_padrao():
    return {
        "manual": EmailService.get_default_manual_template().dict(),
        "automatica": EmailService.get_default_automatic_template().dict(),
    }

@api_router.post("/preview-email")
async def preview_email(
    template: EmailTemplate,
    modalidade: ModalidadeEnum = ModalidadeEnum.MANUAL
):
    """Preview do email com dados de exemplo"""
    try:
        # Criar influenciador de exemplo
        influenciador_exemplo = Influenciador(
            nome="João Silva",
            email="joao@exemplo.com",
            instagram="joaosilva",
            tiktok="joaosilva",
            youtube="Canal do João",
            modalidade=modalidade,
            empresa="Empresa Exemplo"
        )
        
        # Criar config de exemplo
        config_exemplo = EmailConfig(
            cliente_email="contato@empresa.com",
            cliente_nome="Empresa Exemplo",
            gmail_email="system@gmail.com",
            gmail_password="senha",
            template_manual=template if modalidade == ModalidadeEnum.MANUAL else EmailService.get_default_manual_template(),
            template_automatica=template if modalidade == ModalidadeEnum.AUTOMATICA else EmailService.get_default_automatic_template()
        )
        
        html_content = EmailService.template_to_html(template, influenciador_exemplo, config_exemplo)
        
        return {"html": html_content}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao gerar preview: {str(e)}")

@api_router.post("/test-email")
async def testar_email(email_destino: EmailStr):
    try:
        config = await EmailService.get_email_config()
        
        test_content = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Teste de Configuração de Email</h2>
            <p>Esta é uma mensagem de teste do sistema {config.cliente_nome}.</p>
            <p>Se você recebeu este email, a configuração está funcionando corretamente!</p>
            <p><small>Data/Hora: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}</small></p>
        </body>
        </html>
        """
        
        await EmailService.send_email(
            email_destino, 
            "Teste de Configuração - Portal Influenciadores", 
            test_content
        )
        
        return {"message": "Email de teste enviado com sucesso!", "destinatario": email_destino}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro no teste de email: {str(e)}")

# Campanhas Routes
@api_router.post("/campanhas", response_model=Campanha)
async def criar_campanha(campanha_data: CampanhaCreate):
    campanha = Campanha(**campanha_data.dict())
    campanha.total_influenciadores = len(campanha_data.influenciadores_ids)
    
    await db.campanhas.insert_one(campanha.dict())
    return campanha

@api_router.get("/campanhas", response_model=List[Campanha])
async def listar_campanhas():
    campanhas = await db.campanhas.find().sort("data_criacao", -1).to_list(1000)
    return [Campanha(**camp) for camp in campanhas]

@api_router.get("/campanhas/{campanha_id}", response_model=Campanha)
async def obter_campanha(campanha_id: str):
    campanha = await db.campanhas.find_one({"id": campanha_id})
    if not campanha:
        raise HTTPException(status_code=404, detail="Campanha não encontrada")
    return Campanha(**campanha)

@api_router.put("/campanhas/{campanha_id}", response_model=Campanha)
async def atualizar_campanha(campanha_id: str, campanha_data: CampanhaCreate):
    result = await db.campanhas.update_one(
        {"id": campanha_id},
        {"$set": {**campanha_data.dict(), "data_ultima_atualizacao": datetime.utcnow()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Campanha não encontrada")
    
    return await obter_campanha(campanha_id)

@api_router.delete("/campanhas/{campanha_id}")
async def deletar_campanha(campanha_id: str):
    result = await db.campanhas.delete_one({"id": campanha_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Campanha não encontrada")
    
    # Deletar resultados associados
    await db.resultados.delete_many({"campanha_id": campanha_id})
    
    return {"message": "Campanha deletada com sucesso"}

@api_router.put("/campanhas/{campanha_id}/status")
async def atualizar_status_campanha(campanha_id: str, novo_status: StatusCampanhaEnum):
    result = await db.campanhas.update_one(
        {"id": campanha_id},
        {"$set": {"status": novo_status, "data_ultima_atualizacao": datetime.utcnow()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Campanha não encontrada")
    
    return {"message": "Status atualizado com sucesso"}

# Resultados Routes
@api_router.post("/resultados", response_model=ResultadoCampanha)
async def criar_resultado(resultado_data: ResultadoCampanhaCreate):
    resultado = ResultadoCampanha(**resultado_data.dict())
    await db.resultados.insert_one(resultado.dict())
    
    # Atualizar métricas da campanha
    await atualizar_metricas_campanha(resultado_data.campanha_id)
    
    return resultado

@api_router.get("/resultados/campanha/{campanha_id}", response_model=List[ResultadoCampanha])
async def obter_resultados_campanha(campanha_id: str):
    resultados = await db.resultados.find({"campanha_id": campanha_id}).to_list(1000)
    return [ResultadoCampanha(**res) for res in resultados]

async def atualizar_metricas_campanha(campanha_id: str):
    # Buscar todos os resultados da campanha
    resultados = await db.resultados.find({"campanha_id": campanha_id}).to_list(1000)
    
    if resultados:
        total_posts = len(resultados)
        total_visualizacoes = sum(r.get("visualizacoes", 0) for r in resultados)
        total_curtidas = sum(r.get("curtidas", 0) for r in resultados)
        total_comentarios = sum(r.get("comentarios", 0) for r in resultados)
        total_compartilhamentos = sum(r.get("compartilhamentos", 0) for r in resultados)
        
        # Atualizar campanha
        await db.campanhas.update_one(
            {"id": campanha_id},
            {"$set": {
                "total_posts": total_posts,
                "total_visualizacoes": total_visualizacoes,
                "total_curtidas": total_curtidas,
                "total_comentarios": total_comentarios,
                "total_compartilhamentos": total_compartilhamentos,
                "data_ultima_atualizacao": datetime.utcnow()
            }}
        )

# Dashboard Route
@api_router.get("/dashboard", response_model=DashboardStats)
async def obter_dashboard():
    return await generate_mock_dashboard_data()

# Manter endpoints originais para compatibilidade
@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()