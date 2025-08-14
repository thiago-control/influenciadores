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

class EmailConfig(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    cliente_email: EmailStr
    cliente_nome: str
    gmail_email: EmailStr
    gmail_password: str  # App password do Gmail
    assunto_manual: str = "Instruções para Coleta de Dados - Campanha de Marketing"
    assunto_automatica: str = "Confirmação de Acesso - Campanha de Marketing"
    # Novos campos para personalização do corpo
    corpo_manual: str = ""
    corpo_automatica: str = ""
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
    corpo_manual: Optional[str] = None
    corpo_automatica: Optional[str] = None
    google_drive_folder_id: Optional[str] = None

class CampanhaCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100)
    descricao: Optional[str] = Field(None, max_length=500)
    data_inicio: datetime
    data_fim: datetime
    influenciadores_ids: List[str] = []
    objetivo: Optional[str] = Field(None, max_length=200)
    hashtags: Optional[List[str]] = []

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
        return """
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #2c3e50;">Olá {{NOME_INFLUENCIADOR}}!</h2>
                
                <p>Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing.</p>
                
                <p><strong>Modalidade escolhida:</strong> Coleta Manual</p>
                
                <div style="background-color: #f8f9fa; padding: 15px; border-left: 4px solid #007bff; margin: 20px 0;">
                    <h3 style="margin-top: 0;">📋 Próximos Passos:</h3>
                    <p>Durante o período da campanha, você deverá coletar manualmente os dados de suas redes sociais e nos enviar conforme as instruções.</p>
                </div>
                
                <div style="background-color: #fff3cd; padding: 15px; border: 1px solid #ffeaa7; border-radius: 5px; margin: 20px 0;">
                    <h4>📺 Vídeos com Instruções Detalhadas:</h4>
                    <p>Preparamos vídeos explicativos para cada rede social:</p>
                    <ul>
                        <li><strong>Instagram:</strong> Como extrair dados de stories, posts e insights</li>
                        <li><strong>TikTok:</strong> Como acessar analytics e métricas</li>
                        <li><strong>YouTube:</strong> Como baixar relatórios do YouTube Studio</li>
                    </ul>
                    <p><em>Os links dos vídeos serão enviados em breve.</em></p>
                </div>
                
                <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h4>📱 Suas Redes Cadastradas:</h4>
                    {{REDES_SOCIAIS}}
                </div>
                
                <p style="margin-top: 30px;">
                    <strong>Dúvidas?</strong><br>
                    Entre em contato conosco: {{EMAIL_CLIENTE}}
                </p>
                
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
                <p style="font-size: 12px; color: #666;">
                    Este email foi enviado automaticamente pelo sistema {{NOME_CLIENTE}}.<br>
                    Data de cadastro: {{DATA_CADASTRO}}
                </p>
            </div>
        </body>
        </html>
        """

    @staticmethod
    def get_default_automatic_template():
        return """
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #2c3e50;">Olá {{NOME_INFLUENCIADOR}}!</h2>
                
                <p>Obrigado por se cadastrar em nossa plataforma para compartilhar os resultados de suas campanhas de marketing.</p>
                
                <p><strong>Modalidade escolhida:</strong> Coleta Automática</p>
                
                <div style="background-color: #e3f2fd; padding: 15px; border-left: 4px solid #2196f3; margin: 20px 0;">
                    <h3 style="margin-top: 0;">🔄 Coleta Automática Ativada</h3>
                    <p>Durante o período de vigência da campanha, nossa equipe técnica terá acesso aos dados públicos de suas redes sociais para coleta automática de métricas.</p>
                </div>
                
                <div style="background-color: #fff3cd; padding: 15px; border: 1px solid #ffeaa7; border-radius: 5px; margin: 20px 0;">
                    <h4>🛡️ Privacidade e Segurança:</h4>
                    <ul>
                        <li>Coletamos apenas dados públicos e métricas de performance</li>
                        <li>Não temos acesso a dados pessoais ou privados</li>
                        <li>Todos os dados são tratados conforme LGPD</li>
                        <li>Você pode cancelar a qualquer momento</li>
                    </ul>
                </div>
                
                <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h4>📱 Suas Redes Monitoradas:</h4>
                    {{REDES_SOCIAIS}}
                </div>
                
                <div style="background-color: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h4>📊 Dados Coletados:</h4>
                    <ul>
                        <li>Número de visualizações, curtidas e comentários</li>
                        <li>Alcance e impressões dos posts</li>
                        <li>Engagement rate</li>
                        <li>Crescimento de seguidores durante a campanha</li>
                    </ul>
                </div>
                
                <p style="margin-top: 30px;">
                    <strong>Dúvidas?</strong><br>
                    Entre em contato conosco: {{EMAIL_CLIENTE}}
                </p>
                
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
                <p style="font-size: 12px; color: #666;">
                    Este email foi enviado automaticamente pelo sistema {{NOME_CLIENTE}}.<br>
                    Data de cadastro: {{DATA_CADASTRO}}
                </p>
            </div>
        </body>
        </html>
        """

    @staticmethod
    def replace_placeholders(template: str, influenciador: Influenciador, config: EmailConfig) -> str:
        # Preparar redes sociais
        redes_html = ""
        if influenciador.instagram:
            redes_html += f'<p><strong>Instagram:</strong> @{influenciador.instagram}</p>'
        if influenciador.tiktok:
            redes_html += f'<p><strong>TikTok:</strong> @{influenciador.tiktok}</p>'
        if influenciador.youtube:
            redes_html += f'<p><strong>YouTube:</strong> {influenciador.youtube}</p>'
        
        # Substituir placeholders
        template = template.replace("{{NOME_INFLUENCIADOR}}", influenciador.nome)
        template = template.replace("{{EMAIL_CLIENTE}}", config.cliente_email)
        template = template.replace("{{NOME_CLIENTE}}", config.cliente_nome)
        template = template.replace("{{DATA_CADASTRO}}", influenciador.data_cadastro.strftime('%d/%m/%Y %H:%M'))
        template = template.replace("{{REDES_SOCIAIS}}", redes_html)
        
        return template

    @staticmethod
    def create_email_content(influenciador: Influenciador, config: EmailConfig) -> str:
        if influenciador.modalidade == ModalidadeEnum.MANUAL:
            template = config.corpo_manual if config.corpo_manual else EmailService.get_default_manual_template()
        else:
            template = config.corpo_automatica if config.corpo_automatica else EmailService.get_default_automatic_template()
        
        return EmailService.replace_placeholders(template, influenciador, config)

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
    if not config_dict.get("corpo_manual"):
        config_dict["corpo_manual"] = EmailService.get_default_manual_template()
    if not config_dict.get("corpo_automatica"):
        config_dict["corpo_automatica"] = EmailService.get_default_automatic_template()
    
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
        "manual": EmailService.get_default_manual_template(),
        "automatica": EmailService.get_default_automatic_template(),
        "placeholders": [
            "{{NOME_INFLUENCIADOR}} - Nome do influenciador",
            "{{EMAIL_CLIENTE}} - Email do cliente",
            "{{NOME_CLIENTE}} - Nome da empresa/cliente",
            "{{DATA_CADASTRO}} - Data do cadastro",
            "{{REDES_SOCIAIS}} - Lista das redes sociais cadastradas"
        ]
    }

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