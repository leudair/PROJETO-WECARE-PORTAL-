// Tipos escritos a mao a partir de supabase/migrations/0001_init.sql.
// Assim que o projeto Supabase existir, substituir por:
//   npx supabase gen types typescript --project-id <id> > src/lib/supabase/database.types.ts

export interface LembreteTelegramItem {
  id: number;
  cliente_nome: string | null;
  cliente_telefone: string;
  contato_data: string | null;
  status: string;
  enviado_em: string | null;
  aberto_em: string | null;
  cliques: number;
  confirmado_em: string | null;
  resultado: "chamei" | "nao_consegui" | null;
}

export interface LembretesTelegram {
  no_telegram: boolean;
  na_fila: number;
  recebidos: number;
  recebidos_hoje: number;
  abertos: number;
  chamados: number;
  chamados_hoje: number;
  nao_conseguiu: number;
  sem_resposta: number;
  lista: LembreteTelegramItem[];
}

// Disparo de campanha no Telegram de uma vendedora (portal_disparo_campanha, so admin).
export interface DisparoPais {
  total: number;
  enviados: number;
  faltam: number;
}

export interface DisparoCampanha {
  agenda_total: number;
  brasil: DisparoPais;
  eua: DisparoPais;
  outros: DisparoPais;
  cards: number;
  na_fila: number;
  enviados: number;
  enviados_hoje: number;
  abertos: number;
  chamados: number;
  chamados_hoje: number;
  nao_conseguiu: number;
  sem_acao: number;
  ultimo_envio: string | null;
}

// Painel da vendedora (portal_painel_vendedora): vendas do Financeiro + loja + IA WeCare,
// e o Telegram, no periodo e nas mesmas datas do mes anterior.
export interface MetricasPeriodo {
  de: string;
  ate: string;
  vendas_qtd: number;
  vendas_valor: number;
  financeiro_qtd: number;
  financeiro_valor: number;
  loja_qtd: number;
  loja_valor: number;
  ia_qtd: number;
  ia_valor: number;
  tg_enviados: number;
  tg_abriram: number;
  tg_chamei: number;
  tg_nao_consegui: number;
}

export interface PainelVendedora {
  codigo: string | null;
  dias: number;
  atual: MetricasPeriodo;
  anterior: MetricasPeriodo;
  mes: MetricasPeriodo;
  origens: { origem: string; qtd: number }[];
  no_telegram: boolean;
}

export interface VendaItem {
  origem: "financeiro" | "loja" | "ia";
  quando: string;
  valor: number;
  telefone: string;
  nome: string | null;
  descricao: string | null;
}

export interface MinhasVendas {
  de: string;
  ate: string;
  clientes: number;
  lista: VendaItem[];
}

export type GrupoCards = "vendas" | "nao_pagos";

export interface CardsTelegramResultado {
  clientes: number;
  enviar?: number;
  enviados?: number;
  pulados: number;
  no_telegram?: boolean;
}

export interface CustoIaLinha {
  codigo: string;
  nome: string;
  faturamento: number;
  custo_usd: number;
  custo_brl: number;
  pct: number | null;
}

export interface VisaoGeralPeriodo {
  de: string;
  ate: string;
  vendas_qtd: number;
  faturamento: number;
  ticket: number;
  custo_ia: number;
}

export interface VisaoGeralMes {
  mes: string;
  fechamento: number;
  anuncios: number;
  custo_operacional: number;
  custo_ia: number;
}

export interface VisaoGeralPessoa {
  nome: string;
  codigo: string | null;
  semanas: number;
  primeira: string;
  ultima: string;
  saiu: boolean;
  faturamento: number;
  custo_operacional: number;
  anuncios: number;
  custo_ia: number;
  resultado: number;
  margem: number | null;
}

export interface VisaoGeral {
  ano: number;
  hoje: string;
  dolar: number;
  mes: { atual: VisaoGeralPeriodo; anterior: VisaoGeralPeriodo };
  mensal: VisaoGeralMes[];
  ranking: VisaoGeralPessoa[];
}

export interface InvestidorSemana {
  de: string;
  ate: string;
  faturamento: number;
  vendas: number;
  clientes: number;
  recompra_pct: number | null;
  anuncios: number | null;
  retorno_anuncio: number | null;
  saldo_contas: number | null;
}

export interface InvestidorCenario {
  id: string;
  nome: string;
  faturamento_mes: number | null;
  lucro_mes: number | null;
  lucro_ano: number;
  vendas_por_real: number | null;
  nota: string;
}

export interface InvestidorPlano {
  fonte: string;
  aporte: {
    valor: number;
    participacao_pct: number;
    formato: string;
    valor_empresa_antes: number;
    valor_empresa_depois: number;
    retorno: string;
    distribuicao_lucro_pct: number | null;
    distribuicao_nota: string;
    forma_pagamento: string | null;
  };
  destino: { area: string; valor: number; pct: number; como: string; retorno: string }[];
  etapas: { etapa: string; quando: string; libera: string; condicao: string }[];
  cenarios: InvestidorCenario[];
  estabiliza_meses: number;
  meta_payback: string;
  empate_anuncio: string;
  regras: string[];
  pendentes: string[];
}

export interface Investidor {
  hoje: string;
  base_recompra_desde: string | null;
  semanas: { ultima: InvestidorSemana; anterior: InvestidorSemana };
  plano: InvestidorPlano | null;
}

export interface CustoIa {
  de: string;
  ate: string;
  dolar: number;
  linhas: CustoIaLinha[];
}

// Pagamentos dos links que a vendedora pediu ao Financeiro (portal_pagamentos_links).
export interface PagamentoLinkItem {
  id: number;
  cliente_telefone: string | null;
  valor: number;
  quando: string;
  tipo: string | null;
}

export interface PagamentosLinks {
  aprovados_qtd: number;
  aprovados_valor: number;
  nao_aprovados_qtd: number;
  nao_aprovados_valor: number;
  aguardando_qtd: number;
  aguardando_valor: number;
  aprovados: PagamentoLinkItem[];
  nao_aprovados: PagamentoLinkItem[];
}

export type ContactType = "cliente" | "lead";
export type ContactStatus = "pending" | "done";
export type DispatchStatus = "scheduled" | "sent" | "replied" | "failed";
// Resumo por vendedora calculado no banco (portal_resumo_vendedora).
export interface PortalResumo {
  lembretes_cadastrados: number;
  vendas_portal_qtd: number;
  vendas_portal_valor: number;
  disparos_enviados: number;
  disparos_respondidos: number;
  disparos_falhados: number;
  site_conversas: number;
  site_vendas_qtd: number;
  site_vendas_valor: number;
  site_cancelados: number;
  followups_programados: number;
  followups_pendentes: number;
  codigo_w: string | null;
}

export type CorContato = "verde" | "azul" | "amarelo" | "cinza";
export type ContagemCores = Record<CorContato, number>;
export interface ContatoCor {
  telefone: string;
  nome: string | null;
  cor: CorContato;
  qtd_compras: number | null;
  valor_estimado: number | null;
  data_compra: string | null;
  ultima_msg_cliente: string | null;
  motivo: string | null;
}

export type ProfileRole = "employee" | "admin" | "manager" | "financeiro";

export interface Database {
  public: {
    Tables: {
      analises_perfil: {
        Row: {
          id: string;
          criado_por: string;
          usuario: string;
          perfil: AnalisePerfilDados;
          reels: unknown;
          posts: unknown;
          resultado: AnaliseResultado;
          custo_usd: number | null;
          criado_em: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string;
          whatsapp_number: string;
          role: ProfileRole;
          monthly_goal: number | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          whatsapp_number: string;
          role?: ProfileRole;
          monthly_goal?: number | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      contacts: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          instagram_handle: string | null;
          phone: string;
          contact_type: ContactType;
          attempt_stage: number | null;
          next_contact_date: string;
          status: ContactStatus;
          last_purchase_value: number | null;
          lead_interest_value: number | null;
          converted: boolean;
          converted_at: string | null;
          tags: string[];
          source: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          instagram_handle?: string | null;
          phone: string;
          contact_type: ContactType;
          attempt_stage?: number | null;
          next_contact_date: string;
          status?: ContactStatus;
          last_purchase_value?: number | null;
          lead_interest_value?: number | null;
          converted?: boolean;
          converted_at?: string | null;
          tags?: string[];
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contacts"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "contacts_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_notes: {
        Row: {
          id: string;
          contact_id: string;
          author: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          contact_id: string;
          author: string;
          content: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contact_notes"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "contact_notes_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
        ];
      };
      faturamento_mensal_empresa: {
        Row: {
          mes: string;
          vendas: number;
          novos_clientes: number;
          faturamento: number;
          lucro: number | null;
          created_at: string;
        };
        Insert: {
          mes: string;
          vendas?: number;
          novos_clientes?: number;
          faturamento: number;
          lucro?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["faturamento_mensal_empresa"]["Insert"]>;
        Relationships: [];
      };
      funcionarios_historico: {
        Row: {
          id: string;
          profile_id: string | null;
          nome: string;
          codigo_vendedora: string | null;
          cargo: string | null;
          data_entrada: string | null;
          data_saida: string | null;
          observacao: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id?: string | null;
          nome: string;
          codigo_vendedora?: string | null;
          cargo?: string | null;
          data_entrada?: string | null;
          data_saida?: string | null;
          observacao?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["funcionarios_historico"]["Insert"]>;
        Relationships: [];
      };
      funcionarios_documentos: {
        Row: {
          id: string;
          funcionario_id: string;
          tipo: string;
          nome_arquivo: string;
          caminho_storage: string;
          data_inicio: string | null;
          data_fim: string | null;
          observacao: string | null;
          enviado_por: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          funcionario_id: string;
          tipo: string;
          nome_arquivo: string;
          caminho_storage: string;
          data_inicio?: string | null;
          data_fim?: string | null;
          observacao?: string | null;
          enviado_por?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["funcionarios_documentos"]["Insert"]>;
        Relationships: [];
      };
      despesas_fixas: {
        Row: {
          id: string;
          descricao: string;
          categoria: string;
          valor_padrao: number;
          dia_vencimento: number;
          ativa: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          descricao: string;
          categoria: string;
          valor_padrao: number;
          dia_vencimento: number;
          ativa?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["despesas_fixas"]["Insert"]>;
        Relationships: [];
      };
      despesas: {
        Row: {
          id: string;
          despesa_fixa_id: string | null;
          descricao: string;
          categoria: string;
          valor: number;
          status: string;
          vencimento: string | null;
          vencimento_mes: string | null;
          data_pagamento: string | null;
          comprovante_path: string | null;
          observacao: string | null;
          created_by: string | null;
          atualizado_por: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          despesa_fixa_id?: string | null;
          descricao: string;
          categoria: string;
          valor: number;
          status?: string;
          vencimento?: string | null;
          vencimento_mes?: string | null;
          data_pagamento?: string | null;
          comprovante_path?: string | null;
          observacao?: string | null;
          created_by?: string | null;
          atualizado_por?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["despesas"]["Insert"]>;
        Relationships: [];
      };
      contas_pagas: {
        Row: {
          id: string;
          mes_chave: string;
          data_pagamento: string;
          arquivo_path: string;
          nome_arquivo: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          mes_chave: string;
          data_pagamento: string;
          arquivo_path: string;
          nome_arquivo: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contas_pagas"]["Insert"]>;
        Relationships: [];
      };
      site_showcase: {
        Row: {
          id: string;
          slug: string;
          title: string;
          niche: string;
          description: string;
          demo_url: string;
          image_url: string | null;
          price_hint: string | null;
          notes: string | null;
          highlight: boolean;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          niche: string;
          description?: string;
          demo_url: string;
          image_url?: string | null;
          price_hint?: string | null;
          notes?: string | null;
          highlight?: boolean;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_showcase"]["Insert"]>;
        Relationships: [];
      };
      crm_classificacao: {
        Row: {
          chave: string;
          codigo_vendedora: string;
          telefone: string;
          nome_novo: string | null;
          nome_antigo: string | null;
          grupo_agenda: string | null;
          grupo_historico: string | null;
          detalhe: string | null;
          pais: string | null;
          conversou_6_meses: boolean;
          ultima_msg: string | null;
          ultima_msg_cliente: string | null;
          comprou_6_meses: boolean | null;
          qtd_compras: number;
          data_compra: string | null;
          origem: string | null;
          data_referencia: string;
          created_at: string;
        };
        Insert: {
          chave: string;
          codigo_vendedora?: string;
          telefone: string;
          nome_novo?: string | null;
          nome_antigo?: string | null;
          grupo_agenda?: string | null;
          grupo_historico?: string | null;
          detalhe?: string | null;
          pais?: string | null;
          conversou_6_meses?: boolean;
          ultima_msg?: string | null;
          ultima_msg_cliente?: string | null;
          comprou_6_meses?: boolean | null;
          qtd_compras?: number;
          data_compra?: string | null;
          origem?: string | null;
          data_referencia: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["crm_classificacao"]["Insert"]>;
        Relationships: [];
      };
      reunioes: {
        Row: {
          id: string;
          owner_id: string;
          contact_id: string | null;
          titulo: string;
          data: string;
          hora: string | null;
          observacao: string | null;
          status: string;
          origem: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          contact_id?: string | null;
          titulo: string;
          data: string;
          hora?: string | null;
          observacao?: string | null;
          status?: string;
          origem?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reunioes"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "reunioes_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reunioes_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      // wa_funcionarios mora no sistema do WhatsApp (nao e' do Portal) — so os
      // campos que o Portal realmente le (ex: achar o telegram_chat_id de uma
      // vendedora pelo profile_id, no botao "Telegram" do /admin/crm).
      wa_funcionarios: {
        Row: {
          id: number;
          nome: string;
          codigo: string | null;
          profile_id: string | null;
          telegram_chat_id: number | null;
        };
        Insert: {
          id?: number;
          nome: string;
          codigo?: string | null;
          profile_id?: string | null;
          telegram_chat_id?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["wa_funcionarios"]["Insert"]>;
        Relationships: [];
      };
      message_templates: {
        Row: {
          stage: number;
          body: string;
          updated_at: string;
        };
        Insert: {
          stage: number;
          body?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["message_templates"]["Insert"]>;
        Relationships: [];
      };
      reminder_dispatches: {
        Row: {
          id: string;
          contact_id: string;
          employee_id: string;
          scheduled_for: string;
          sent_at: string | null;
          zapi_message_id: string | null;
          replied_at: string | null;
          status: DispatchStatus;
          confirmation_code: string | null;
          flagged_suspicious: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          contact_id: string;
          employee_id: string;
          scheduled_for: string;
          sent_at?: string | null;
          zapi_message_id?: string | null;
          replied_at?: string | null;
          status?: DispatchStatus;
          confirmation_code?: string | null;
          flagged_suspicious?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reminder_dispatches"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "reminder_dispatches_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reminder_dispatches_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_notices: {
        Row: {
          id: string;
          employee_id: string;
          created_by: string;
          message: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          created_by: string;
          message: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["employee_notices"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "employee_notices_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_notices_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      financial_entries: {
        Row: {
          id: string;
          employee_id: string;
          week_start_date: string;
          week_end_date: string;
          faturamento: number;
          recebido: number;
          custo_operacional: number;
          custo_anuncios: number;
          custo_ia: number;
          observacao: string | null;
          status: string;
          created_by: string;
          atualizado_por: string | null;
          confirmado_por: string | null;
          confirmado_em: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          week_start_date: string;
          week_end_date: string;
          faturamento: number;
          recebido?: number;
          custo_operacional: number;
          custo_anuncios: number;
          custo_ia?: number;
          observacao?: string | null;
          status?: string;
          created_by: string;
          atualizado_por?: string | null;
          confirmado_por?: string | null;
          confirmado_em?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["financial_entries"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "financial_entries_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_entries_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      monthly_revenue_entries: {
        Row: {
          id: string;
          employee_id: string;
          month_start_date: string;
          faturamento: number;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          month_start_date: string;
          faturamento: number;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["monthly_revenue_entries"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "monthly_revenue_entries_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "monthly_revenue_entries_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_expediente: {
        Row: {
          id: number;
          profile_id: string;
          dia: string;
          aberto_em: string;
          fechado_em: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      portal_relatorio_dia: {
        Row: {
          id: number;
          profile_id: string;
          dia: string;
          resumo: PortalResumo;
          observacao: string | null;
          assinado_em: string;
          gerente_id: string | null;
          gerente_assinado_em: string | null;
          gerente_observacao: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      portal_tem_codigo: { Args: Record<PropertyKey, never>; Returns: boolean };
      portal_definir_codigo: { Args: { p_novo: string; p_atual?: string | null }; Returns: string };
      portal_abrir_dia: { Args: { p_codigo: string }; Returns: string };
      portal_fechar_dia: { Args: { p_codigo: string; p_observacao?: string | null }; Returns: string };
      portal_gerente_assinar: {
        Args: { p_relatorio: number; p_codigo: string; p_observacao?: string | null };
        Returns: string;
      };
      portal_registrar_ver_como: { Args: { p_alvo: string }; Returns: undefined };
      portal_contatos_por_cor: { Args: { p_profile: string }; Returns: ContagemCores };
      portal_lista_contatos_cor: {
        Args: { p_profile: string; p_cor: string; p_limite?: number };
        Returns: ContatoCor[];
      };
      portal_lembretes_telegram: {
        Args: { p_profile: string; p_dias?: number; p_limite?: number };
        Returns: LembretesTelegram | null;
      };
      portal_disparo_campanha: {
        Args: { p_codigo: string };
        Returns: DisparoCampanha | null;
      };
      portal_resumo_vendedora: { Args: { p_profile: string; p_de: string; p_ate: string }; Returns: PortalResumo };
      portal_pagamentos_links: {
        Args: { p_profile: string; p_de: string; p_ate: string; p_limite?: number };
        Returns: PagamentosLinks | null;
      };
      portal_painel_vendedora: { Args: { p_profile: string; p_dias: number }; Returns: PainelVendedora | null };
      portal_minhas_vendas: { Args: { p_profile: string; p_dias: number }; Returns: MinhasVendas | null };
      portal_cards_telegram: {
        Args: { p_profile: string; p_dias: number; p_grupo: GrupoCards; p_confirmar: boolean };
        Returns: CardsTelegramResultado;
      };
      portal_custo_ia: { Args: { p_de: string; p_ate: string }; Returns: CustoIa };
      portal_visao_geral: { Args: { p_ano: number }; Returns: VisaoGeral };
      portal_investidor: { Args: Record<PropertyKey, never>; Returns: Investidor };
      portal_equipe_resumo: { Args: Record<PropertyKey, never>; Returns: EquipeResumo };
      get_weekly_leaderboard: {
        Args: Record<PropertyKey, never>;
        Returns: {
          employee_id: string;
          full_name: string;
          faturamento: number;
          week_start_date: string;
          week_end_date: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

// Central da equipe (/admin/employees): resumo por acesso do portal (portal_equipe_resumo).
export type EquipePessoa = {
  vendas: number | null;
  qtd: number | null;
  vendas_ant: number | null;
  custo_ia: number | null;
  ultima_venda: string | null;
  ultimo_acesso: string | null;
};
export type EquipeResumo = {
  de: string;
  ate: string;
  de_ant: string;
  ate_ant: string;
  pessoas: Record<string, EquipePessoa>;
};

// Analise de perfil do Instagram (tabela analises_perfil, gravada pela funcao analise-perfil).
export type AnalisePerfilDados = {
  username: string;
  nome: string | null;
  bio: string | null;
  link: string | null;
  categoria: string | null;
  verificado: boolean;
  foto: string | null;
  seguidores: number | null;
  seguindo: number | null;
  publicacoes: number | null;
};
export type AnalisePilar = {
  id: string;
  nome: string;
  nota: number;
  max: number;
  resumo: string;
  status: "bom" | "medio" | "ruim";
};
export type AnaliseReels = {
  url: string | null;
  views: number | null;
  curtidas: number | null;
  comentarios: number | null;
  data: string | null;
  legenda: string;
  capa: string | null;
};
export type AnaliseResultado = {
  nota: number;
  nivel: string;
  pilares: AnalisePilar[];
  numeros: {
    seguidores: number;
    seguindo: number | null;
    publicacoes: number | null;
    media_views: number | null;
    alcance_pct: number | null;
    engajamento_pct: number | null;
    posts_30d: number;
    reels_analisados: number;
  };
  melhor: AnaliseReels | null;
  pior: AnaliseReels | null;
  recomendacoes: { titulo: string; texto: string }[];
  pacote: { nome: string; preco: number; publicacoes: number; views_extra: number; views_depois: number | null };
};
