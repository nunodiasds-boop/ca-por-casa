
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "agregado": {
                  Row: {
                    "atualizado_em": string,"bebe_nascido": boolean,"bebe_nascimento": string | null,"calendario_json": NonNullable<Json>,"criado_em": string,"criado_por": string | null,"ferias_automatico": boolean,"id": string,"nome": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"bebe_nascido"?: boolean,"bebe_nascimento"?: string | null,"calendario_json"?: NonNullable<Json>,"criado_em"?: string,"criado_por"?: string | null,"ferias_automatico"?: boolean,"id"?: string,"nome": string
                  }
                  Update: {
                    "atualizado_em"?: string,"bebe_nascido"?: boolean,"bebe_nascimento"?: string | null,"calendario_json"?: NonNullable<Json>,"criado_em"?: string,"criado_por"?: string | null,"ferias_automatico"?: boolean,"id"?: string,"nome"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "agregado_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"bebe_atividade": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"experimentada_em": string | null,"faixa": Database["public"]['Enums']["faixa_bebe"],"id": string,"ordem": number,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"experimentada_em"?: string | null,"faixa": Database["public"]['Enums']["faixa_bebe"],"id"?: string,"ordem"?: number,"texto": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"experimentada_em"?: string | null,"faixa"?: Database["public"]['Enums']["faixa_bebe"],"id"?: string,"ordem"?: number,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bebe_atividade_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bebe_atividade_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"bebe_marco": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"data": string | null,"foto_path": string | null,"id": string,"nota": string | null,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"data"?: string | null,"foto_path"?: string | null,"id"?: string,"nota"?: string | null,"titulo": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"data"?: string | null,"foto_path"?: string | null,"id"?: string,"nota"?: string | null,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bebe_marco_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bebe_marco_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"bebe_registo": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"fim": string | null,"id": string,"inicio": string,"nota": string | null,"tipo": Database["public"]['Enums']["tipo_bebe_registo"]
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"fim"?: string | null,"id"?: string,"inicio"?: string,"nota"?: string | null,"tipo": Database["public"]['Enums']["tipo_bebe_registo"]
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"fim"?: string | null,"id"?: string,"inicio"?: string,"nota"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_bebe_registo"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "bebe_registo_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bebe_registo_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"bebe_vacina": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"feita_em": string | null,"id": string,"idade": string | null,"nome": string,"ordem": number
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"feita_em"?: string | null,"id"?: string,"idade"?: string | null,"nome": string,"ordem"?: number
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"feita_em"?: string | null,"id"?: string,"idade"?: string | null,"nome"?: string,"ordem"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "bebe_vacina_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bebe_vacina_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"calendario_fila": {
                  Row: {
                    "agregado_id": string,"calendar_id": string | null,"criado_em": string,"erro": string | null,"google_event_id": string | null,"id": number,"item_id": string,"op": string,"tabela": string,"tentativas": number
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id": string,"calendar_id"?: string | null,"criado_em"?: string,"erro"?: string | null,"google_event_id"?: string | null,"id"?: never,"item_id": string,"op": string,"tabela"?: string,"tentativas"?: number
                  }
                  Update: {
                    "agregado_id"?: string,"calendar_id"?: string | null,"criado_em"?: string,"erro"?: string | null,"google_event_id"?: string | null,"id"?: never,"item_id"?: string,"op"?: string,"tabela"?: string,"tentativas"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "calendario_fila_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    }
                  ]
                },"casa_registo": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"dados_json": NonNullable<Json>,"ficheiro_path": string | null,"fim_garantia": string | null,"id": string,"tipo": Database["public"]['Enums']["tipo_casa"],"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"dados_json"?: NonNullable<Json>,"ficheiro_path"?: string | null,"fim_garantia"?: string | null,"id"?: string,"tipo": Database["public"]['Enums']["tipo_casa"],"titulo": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"dados_json"?: NonNullable<Json>,"ficheiro_path"?: string | null,"fim_garantia"?: string | null,"id"?: string,"tipo"?: Database["public"]['Enums']["tipo_casa"],"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "casa_registo_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "casa_registo_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"compra_item": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"frequente": boolean,"id": string,"na_lista": boolean,"nome": string,"origem_receita_id": string | null,"quantidade": string | null,"riscado": boolean,"seccao": Database["public"]['Enums']["seccao_compra"]
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"frequente"?: boolean,"id"?: string,"na_lista"?: boolean,"nome": string,"origem_receita_id"?: string | null,"quantidade"?: string | null,"riscado"?: boolean,"seccao"?: Database["public"]['Enums']["seccao_compra"]
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"frequente"?: boolean,"id"?: string,"na_lista"?: boolean,"nome"?: string,"origem_receita_id"?: string | null,"quantidade"?: string | null,"riscado"?: boolean,"seccao"?: Database["public"]['Enums']["seccao_compra"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "compra_item_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compra_item_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compra_item_origem_receita_id_fkey"
      columns: ["origem_receita_id"]
isOneToOne: false
      referencedRelation: "receita"
      referencedColumns: ["id"]
    }
                  ]
                },"conclusao": {
                  Row: {
                    "agregado_id": string,"anterior_adiado_para": string | null,"anterior_proxima_data": string | null,"anterior_proximo_quem": Database["public"]['Enums']["chave_pessoa"] | null,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"desfeita": boolean,"feita_em": string,"feita_por": string | null,"id": string,"item_id": string,"origem": Database["public"]['Enums']["origem_conclusao"]
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"anterior_adiado_para"?: string | null,"anterior_proxima_data"?: string | null,"anterior_proximo_quem"?: Database["public"]['Enums']["chave_pessoa"] | null,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"desfeita"?: boolean,"feita_em"?: string,"feita_por"?: string | null,"id"?: string,"item_id": string,"origem"?: Database["public"]['Enums']["origem_conclusao"]
                  }
                  Update: {
                    "agregado_id"?: string,"anterior_adiado_para"?: string | null,"anterior_proxima_data"?: string | null,"anterior_proximo_quem"?: Database["public"]['Enums']["chave_pessoa"] | null,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"desfeita"?: boolean,"feita_em"?: string,"feita_por"?: string | null,"id"?: string,"item_id"?: string,"origem"?: Database["public"]['Enums']["origem_conclusao"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "conclusao_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conclusao_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conclusao_feita_por_fkey"
      columns: ["feita_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conclusao_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "item"
      referencedColumns: ["id"]
    }
                  ]
                },"copia_seguranca": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"execucao_url": string | null,"feita_em": string,"id": string,"tipo": Database["public"]['Enums']["tipo_copia"]
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id": string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"execucao_url"?: string | null,"feita_em"?: string,"id"?: string,"tipo": Database["public"]['Enums']["tipo_copia"]
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"execucao_url"?: string | null,"feita_em"?: string,"id"?: string,"tipo"?: Database["public"]['Enums']["tipo_copia"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "copia_seguranca_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "copia_seguranca_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"google_conta": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"calendar_id_pessoal": string | null,"casa_calendar_id": string | null,"criado_em": string,"criado_por": string | null,"email": string | null,"erro": string | null,"id": string,"pessoa_id": string,"refresh_token_cifrado": string | null,"sync_token": string | null,"ultima_sync": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendar_id_pessoal"?: string | null,"casa_calendar_id"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"email"?: string | null,"erro"?: string | null,"id"?: string,"pessoa_id": string,"refresh_token_cifrado"?: string | null,"sync_token"?: string | null,"ultima_sync"?: string | null
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendar_id_pessoal"?: string | null,"casa_calendar_id"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"email"?: string | null,"erro"?: string | null,"id"?: string,"pessoa_id"?: string,"refresh_token_cifrado"?: string | null,"sync_token"?: string | null,"ultima_sync"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "google_conta_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "google_conta_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "google_conta_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: true
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"guardado": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"etiquetas": (string)[],"id": string,"para_quem": string | null,"preview_json": Json | null,"tipo": Database["public"]['Enums']["tipo_guardado"],"titulo": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"etiquetas"?: (string)[],"id"?: string,"para_quem"?: string | null,"preview_json"?: Json | null,"tipo": Database["public"]['Enums']["tipo_guardado"],"titulo": string,"url"?: string | null
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"etiquetas"?: (string)[],"id"?: string,"para_quem"?: string | null,"preview_json"?: Json | null,"tipo"?: Database["public"]['Enums']["tipo_guardado"],"titulo"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "guardado_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardado_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"item": {
                  Row: {
                    "adiado_para": string | null,"agregado_id": string,"aparece_hoje": boolean,"arquivado": boolean,"atualizado_em": string,"calendar_id": string | null,"categoria": string | null,"criado_em": string,"criado_por": string | null,"data_inicio": string | null,"debito_direto": boolean,"duracao_min": number | null,"essencial": boolean,"etiquetas": (string)[],"foto_fatura_path": string | null,"google_event_id": string | null,"hora": string | null,"icone": string | null,"id": string,"janela_dias": number,"link_pagamento": string | null,"local": string | null,"mb_entidade": string | null,"mb_referencia": string | null,"modo": Database["public"]['Enums']["modo_data"],"notas": string | null,"para_calendario": boolean,"periodicidade": Database["public"]['Enums']["periodicidade"],"proxima_data": string | null,"proximo_quem": Database["public"]['Enums']["chave_pessoa"] | null,"quem": Database["public"]['Enums']["quem"],"rrule": string | null,"tipo": Database["public"]['Enums']["tipo_item"],"titulo": string,"valor": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "adiado_para"?: string | null,"agregado_id"?: string,"aparece_hoje"?: boolean,"arquivado"?: boolean,"atualizado_em"?: string,"calendar_id"?: string | null,"categoria"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"data_inicio"?: string | null,"debito_direto"?: boolean,"duracao_min"?: number | null,"essencial"?: boolean,"etiquetas"?: (string)[],"foto_fatura_path"?: string | null,"google_event_id"?: string | null,"hora"?: string | null,"icone"?: string | null,"id"?: string,"janela_dias"?: number,"link_pagamento"?: string | null,"local"?: string | null,"mb_entidade"?: string | null,"mb_referencia"?: string | null,"modo"?: Database["public"]['Enums']["modo_data"],"notas"?: string | null,"para_calendario"?: boolean,"periodicidade"?: Database["public"]['Enums']["periodicidade"],"proxima_data"?: string | null,"proximo_quem"?: Database["public"]['Enums']["chave_pessoa"] | null,"quem"?: Database["public"]['Enums']["quem"],"rrule"?: string | null,"tipo": Database["public"]['Enums']["tipo_item"],"titulo": string,"valor"?: number | null
                  }
                  Update: {
                    "adiado_para"?: string | null,"agregado_id"?: string,"aparece_hoje"?: boolean,"arquivado"?: boolean,"atualizado_em"?: string,"calendar_id"?: string | null,"categoria"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"data_inicio"?: string | null,"debito_direto"?: boolean,"duracao_min"?: number | null,"essencial"?: boolean,"etiquetas"?: (string)[],"foto_fatura_path"?: string | null,"google_event_id"?: string | null,"hora"?: string | null,"icone"?: string | null,"id"?: string,"janela_dias"?: number,"link_pagamento"?: string | null,"local"?: string | null,"mb_entidade"?: string | null,"mb_referencia"?: string | null,"modo"?: Database["public"]['Enums']["modo_data"],"notas"?: string | null,"para_calendario"?: boolean,"periodicidade"?: Database["public"]['Enums']["periodicidade"],"proxima_data"?: string | null,"proximo_quem"?: Database["public"]['Enums']["chave_pessoa"] | null,"quem"?: Database["public"]['Enums']["quem"],"rrule"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_item"],"titulo"?: string,"valor"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "item_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"item_subpasso": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"feito": boolean,"id": string,"item_id": string,"ordem": number,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"feito"?: boolean,"id"?: string,"item_id": string,"ordem"?: number,"texto": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"feito"?: boolean,"id"?: string,"item_id"?: string,"ordem"?: number,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_subpasso_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "item_subpasso_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "item_subpasso_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "item"
      referencedColumns: ["id"]
    }
                  ]
                },"mala_modelo_item": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"id": string,"modelo": Database["public"]['Enums']["modelo_mala"],"ordem": number,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"modelo": Database["public"]['Enums']["modelo_mala"],"ordem"?: number,"texto": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"modelo"?: Database["public"]['Enums']["modelo_mala"],"ordem"?: number,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "mala_modelo_item_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mala_modelo_item_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"nfc_leitura": {
                  Row: {
                    "agregado_id": string,"criado_em": string,"id": string,"lido_em": string,"pessoa_id": string,"tag_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id": string,"criado_em"?: string,"id"?: string,"lido_em"?: string,"pessoa_id": string,"tag_id": string
                  }
                  Update: {
                    "agregado_id"?: string,"criado_em"?: string,"id"?: string,"lido_em"?: string,"pessoa_id"?: string,"tag_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "nfc_leitura_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nfc_leitura_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nfc_leitura_tag_id_fkey"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "nfc_tag"
      referencedColumns: ["id"]
    }
                  ]
                },"nfc_tag": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"id": string,"item_id": string,"sitio": string | null,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"item_id": string,"sitio"?: string | null,"slug": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"item_id"?: string,"sitio"?: string | null,"slug"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "nfc_tag_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nfc_tag_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nfc_tag_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "item"
      referencedColumns: ["id"]
    }
                  ]
                },"nfc_token": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"hash": string,"id": string,"pessoa_id": string,"revogado": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"hash": string,"id"?: string,"pessoa_id": string,"revogado"?: boolean
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"hash"?: string,"id"?: string,"pessoa_id"?: string,"revogado"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "nfc_token_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nfc_token_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nfc_token_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"nos_registo": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"calendar_id": string | null,"criado_em": string,"criado_por": string | null,"data": string | null,"feito": boolean,"google_event_id": string | null,"id": string,"texto": string,"tipo": Database["public"]['Enums']["tipo_nos"]
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendar_id"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"data"?: string | null,"feito"?: boolean,"google_event_id"?: string | null,"id"?: string,"texto": string,"tipo": Database["public"]['Enums']["tipo_nos"]
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendar_id"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"data"?: string | null,"feito"?: boolean,"google_event_id"?: string | null,"id"?: string,"texto"?: string,"tipo"?: Database["public"]['Enums']["tipo_nos"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "nos_registo_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nos_registo_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"notificacao_enviada": {
                  Row: {
                    "agregado_id": string,"chave": string,"criado_em": string,"id": string,"pessoa_id": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id": string,"chave": string,"criado_em"?: string,"id"?: string,"pessoa_id": string,"tipo": string
                  }
                  Update: {
                    "agregado_id"?: string,"chave"?: string,"criado_em"?: string,"id"?: string,"pessoa_id"?: string,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notificacao_enviada_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notificacao_enviada_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"pausa": {
                  Row: {
                    "agregado_id": string,"ativa": boolean,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"fim": string,"id": string,"inicio": string,"tipo": Database["public"]['Enums']["tipo_pausa"],"viagem_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"ativa"?: boolean,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"fim": string,"id"?: string,"inicio": string,"tipo": Database["public"]['Enums']["tipo_pausa"],"viagem_id"?: string | null
                  }
                  Update: {
                    "agregado_id"?: string,"ativa"?: boolean,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"fim"?: string,"id"?: string,"inicio"?: string,"tipo"?: Database["public"]['Enums']["tipo_pausa"],"viagem_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "pausa_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pausa_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pausa_viagem_fkey"
      columns: ["viagem_id"]
isOneToOne: false
      referencedRelation: "viagem"
      referencedColumns: ["id"]
    }
                  ]
                },"pessoa": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"chave": Database["public"]['Enums']["chave_pessoa"],"cor": string,"criado_em": string,"criado_por": string | null,"email": string,"id": string,"inicial": string,"nome": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id": string,"atualizado_em"?: string,"chave": Database["public"]['Enums']["chave_pessoa"],"cor": string,"criado_em"?: string,"criado_por"?: string | null,"email": string,"id"?: string,"inicial": string,"nome": string,"user_id"?: string | null
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"chave"?: Database["public"]['Enums']["chave_pessoa"],"cor"?: string,"criado_em"?: string,"criado_por"?: string | null,"email"?: string,"id"?: string,"inicial"?: string,"nome"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "pessoa_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pessoa_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"preferencia": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"calendario_json": NonNullable<Json>,"criado_em": string,"criado_por": string | null,"id": string,"modo": string,"notificacoes_json": NonNullable<Json>,"pessoa_id": string,"tema": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendario_json"?: NonNullable<Json>,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"modo"?: string,"notificacoes_json"?: NonNullable<Json>,"pessoa_id": string,"tema"?: string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendario_json"?: NonNullable<Json>,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"modo"?: string,"notificacoes_json"?: NonNullable<Json>,"pessoa_id"?: string,"tema"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "preferencia_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "preferencia_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "preferencia_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: true
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"push_subscricao": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"chaves": NonNullable<Json>,"criado_em": string,"criado_por": string | null,"endpoint": string,"id": string,"pessoa_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"chaves": NonNullable<Json>,"criado_em"?: string,"criado_por"?: string | null,"endpoint": string,"id"?: string,"pessoa_id": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"chaves"?: NonNullable<Json>,"criado_em"?: string,"criado_por"?: string | null,"endpoint"?: string,"id"?: string,"pessoa_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscricao_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "push_subscricao_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "push_subscricao_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"receita": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"etiquetas": (string)[],"fonte": string | null,"foto_path": string | null,"id": string,"link": string | null,"notas": string | null,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"etiquetas"?: (string)[],"fonte"?: string | null,"foto_path"?: string | null,"id"?: string,"link"?: string | null,"notas"?: string | null,"titulo": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"etiquetas"?: (string)[],"fonte"?: string | null,"foto_path"?: string | null,"id"?: string,"link"?: string | null,"notas"?: string | null,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "receita_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "receita_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"receita_ingrediente": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"id": string,"ordem": number,"receita_id": string,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"ordem"?: number,"receita_id": string,"texto": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"ordem"?: number,"receita_id"?: string,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "receita_ingrediente_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "receita_ingrediente_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "receita_ingrediente_receita_id_fkey"
      columns: ["receita_id"]
isOneToOne: false
      referencedRelation: "receita"
      referencedColumns: ["id"]
    }
                  ]
                },"receita_opiniao": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"id": string,"pessoa_id": string,"receita_id": string,"valor": Database["public"]['Enums']["valor_opiniao"]
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"pessoa_id": string,"receita_id": string,"valor": Database["public"]['Enums']["valor_opiniao"]
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"id"?: string,"pessoa_id"?: string,"receita_id"?: string,"valor"?: Database["public"]['Enums']["valor_opiniao"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "receita_opiniao_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "receita_opiniao_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "receita_opiniao_pessoa_id_fkey"
      columns: ["pessoa_id"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "receita_opiniao_receita_id_fkey"
      columns: ["receita_id"]
isOneToOne: false
      referencedRelation: "receita"
      referencedColumns: ["id"]
    }
                  ]
                },"viagem": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"calendar_id": string | null,"criado_em": string,"criado_por": string | null,"destino": string,"fim": string,"google_event_id": string | null,"id": string,"inicio": string,"notas": string | null,"_ferias_acertar_pausa": undefined | null
                  }
                  ComputedFields: "_ferias_acertar_pausa"
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendar_id"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"destino": string,"fim": string,"google_event_id"?: string | null,"id"?: string,"inicio": string,"notas"?: string | null
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"calendar_id"?: string | null,"criado_em"?: string,"criado_por"?: string | null,"destino"?: string,"fim"?: string,"google_event_id"?: string | null,"id"?: string,"inicio"?: string,"notas"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "viagem_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "viagem_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    }
                  ]
                },"viagem_mala": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"feito": boolean,"id": string,"ordem": number,"texto": string,"viagem_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"feito"?: boolean,"id"?: string,"ordem"?: number,"texto": string,"viagem_id": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"feito"?: boolean,"id"?: string,"ordem"?: number,"texto"?: string,"viagem_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "viagem_mala_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "viagem_mala_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "viagem_mala_viagem_id_fkey"
      columns: ["viagem_id"]
isOneToOne: false
      referencedRelation: "viagem"
      referencedColumns: ["id"]
    }
                  ]
                },"viagem_reserva": {
                  Row: {
                    "agregado_id": string,"atualizado_em": string,"criado_em": string,"criado_por": string | null,"ficheiro_path": string | null,"id": string,"link": string | null,"texto": string,"viagem_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"ficheiro_path"?: string | null,"id"?: string,"link"?: string | null,"texto": string,"viagem_id": string
                  }
                  Update: {
                    "agregado_id"?: string,"atualizado_em"?: string,"criado_em"?: string,"criado_por"?: string | null,"ficheiro_path"?: string | null,"id"?: string,"link"?: string | null,"texto"?: string,"viagem_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "viagem_reserva_agregado_id_fkey"
      columns: ["agregado_id"]
isOneToOne: false
      referencedRelation: "agregado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "viagem_reserva_criado_por_fkey"
      columns: ["criado_por"]
isOneToOne: false
      referencedRelation: "pessoa"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "viagem_reserva_viagem_id_fkey"
      columns: ["viagem_id"]
isOneToOne: false
      referencedRelation: "viagem"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "_calendario_reavaliar":
{ Args: { "p_agregado_id": string }; Returns: undefined
                           },
"_ferias_acertar_pausa":
{ Args: { "p_viagem": Omit<Database["public"]['Tables']["viagem"]['Row'], Database["public"]['Tables']["viagem"]['ComputedFields']> }; Returns: undefined
                           },
"acordar_calendario":
{ Args: { "p_acao"?: string }; Returns: undefined
                           },
"acordar_funcao":
{ Args: { "p_corpo": Json,"p_funcao": string }; Returns: undefined
                           },
"calendario_aplicar":
{ Args: { "p_agregado_id": string,"p_alteracoes": Json }; Returns: undefined
                           },
"calendario_reclamar":
{ Args: { "p_limite"?: number }; Returns: {
              "agregado_id": string,
"calendar_id": string | null,
"criado_em": string,
"erro": string | null,
"google_event_id": string | null,
"id": number,
"item_id": string,
"op": string,
"tabela": string,
"tentativas": number
            }[]
                          SetofOptions: {
        from: "*"
        to: "calendario_fila"
        isOneToOne: false
        isSetofReturn: true
      } },
"configurar_agregado":
{ Args: { "p_bebe_nascimento"?: string,"p_email_nuno": string,"p_email_rita": string,"p_nome": string }; Returns: string
                           },
"desfazer_conclusao":
{ Args: { "p_conclusao_id": string }; Returns: {
              "adiado_para": string | null,
"agregado_id": string,
"aparece_hoje": boolean,
"arquivado": boolean,
"atualizado_em": string,
"calendar_id": string | null,
"categoria": string | null,
"criado_em": string,
"criado_por": string | null,
"data_inicio": string | null,
"debito_direto": boolean,
"duracao_min": number | null,
"essencial": boolean,
"etiquetas": (string)[],
"foto_fatura_path": string | null,
"google_event_id": string | null,
"hora": string | null,
"icone": string | null,
"id": string,
"janela_dias": number,
"link_pagamento": string | null,
"local": string | null,
"mb_entidade": string | null,
"mb_referencia": string | null,
"modo": Database["public"]['Enums']["modo_data"],
"notas": string | null,
"para_calendario": boolean,
"periodicidade": Database["public"]['Enums']["periodicidade"],
"proxima_data": string | null,
"proximo_quem": Database["public"]['Enums']["chave_pessoa"] | null,
"quem": Database["public"]['Enums']["quem"],
"rrule": string | null,
"tipo": Database["public"]['Enums']["tipo_item"],
"titulo": string,
"valor": number | null
            }
                          SetofOptions: {
        from: "*"
        to: "item"
        isOneToOne: true
        isSetofReturn: false
      } },
"espaco_fotos":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"estado_calendarios":
{ Args: Record<PropertyKey, never>; Returns: {
              "casa": boolean,"chave": Database["public"]['Enums']["chave_pessoa"],"email": string,"erro": string,"ligado": boolean,"ultima_sync": string
            }[]
                           },
"fotos_orfas":
{ Args: { "idade"?: string }; Returns: string[]
                           },
"hook_antes_criar_utilizador":
{ Args: { "event": Json }; Returns: Json
                           },
"meu_agregado_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"minha_pessoa_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"pedir_sincronizacao":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"registar_copia_seguranca":
{ Args: { "p_tipo": Database["public"]['Enums']["tipo_copia"],"p_url"?: string }; Returns: undefined
                           },
"tratar_item":
{ Args: { "p_esperado_adiado_para": string,"p_esperado_proxima_data": string,"p_item_id": string,"p_nova_proxima_data": string,"p_novo_proximo_quem": Database["public"]['Enums']["chave_pessoa"],"p_origem"?: Database["public"]['Enums']["origem_conclusao"] }; Returns: {
              "agregado_id": string,
"anterior_adiado_para": string | null,
"anterior_proxima_data": string | null,
"anterior_proximo_quem": Database["public"]['Enums']["chave_pessoa"] | null,
"atualizado_em": string,
"criado_em": string,
"criado_por": string | null,
"desfeita": boolean,
"feita_em": string,
"feita_por": string | null,
"id": string,
"item_id": string,
"origem": Database["public"]['Enums']["origem_conclusao"]
            }
                          SetofOptions: {
        from: "*"
        to: "conclusao"
        isOneToOne: true
        isSetofReturn: false
      } },
"tratar_item_servidor":
{ Args: { "p_esperado_adiado_para": string,"p_esperado_proxima_data": string,"p_item_id": string,"p_nova_proxima_data": string,"p_novo_proximo_quem": Database["public"]['Enums']["chave_pessoa"],"p_origem": Database["public"]['Enums']["origem_conclusao"],"p_pessoa_id": string }; Returns: {
              "agregado_id": string,
"anterior_adiado_para": string | null,
"anterior_proxima_data": string | null,
"anterior_proximo_quem": Database["public"]['Enums']["chave_pessoa"] | null,
"atualizado_em": string,
"criado_em": string,
"criado_por": string | null,
"desfeita": boolean,
"feita_em": string,
"feita_por": string | null,
"id": string,
"item_id": string,
"origem": Database["public"]['Enums']["origem_conclusao"]
            }
                          SetofOptions: {
        from: "*"
        to: "conclusao"
        isOneToOne: true
        isSetofReturn: false
      } }
          }
          Enums: {
            "chave_pessoa": "nuno"|"rita","faixa_bebe": "0-3"|"3-6"|"6-9"|"9-12","modelo_mala": "base"|"bebe","modo_data": "fixa"|"depois_feita","origem_conclusao": "app"|"nfc"|"debito_direto","periodicidade": "unica"|"semanal"|"mensal"|"trimestral"|"semestral"|"anual"|"personalizada","quem": "nuno"|"rita"|"qualquer"|"ambos"|"alternar","seccao_compra": "fruta"|"legumes"|"padaria"|"laticinios"|"talho_peixe"|"mercearia"|"congelados"|"limpeza"|"higiene"|"bebe"|"outros","tipo_bebe_registo": "mamada"|"fralda"|"sono","tipo_casa": "garantia"|"contrato"|"manual"|"contacto"|"codigo","tipo_copia": "base"|"fotos","tipo_guardado": "link"|"ideia"|"presente","tipo_item": "tarefa"|"conta"|"agendamento","tipo_nos": "decisao"|"conversa"|"data_especial","tipo_pausa": "bebe"|"ferias","valor_opiniao": "repetir"|"talvez"|"nao"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "chave_pessoa": ["nuno", "rita"],"faixa_bebe": ["0-3", "3-6", "6-9", "9-12"],"modelo_mala": ["base", "bebe"],"modo_data": ["fixa", "depois_feita"],"origem_conclusao": ["app", "nfc", "debito_direto"],"periodicidade": ["unica", "semanal", "mensal", "trimestral", "semestral", "anual", "personalizada"],"quem": ["nuno", "rita", "qualquer", "ambos", "alternar"],"seccao_compra": ["fruta", "legumes", "padaria", "laticinios", "talho_peixe", "mercearia", "congelados", "limpeza", "higiene", "bebe", "outros"],"tipo_bebe_registo": ["mamada", "fralda", "sono"],"tipo_casa": ["garantia", "contrato", "manual", "contacto", "codigo"],"tipo_copia": ["base", "fotos"],"tipo_guardado": ["link", "ideia", "presente"],"tipo_item": ["tarefa", "conta", "agendamento"],"tipo_nos": ["decisao", "conversa", "data_especial"],"tipo_pausa": ["bebe", "ferias"],"valor_opiniao": ["repetir", "talvez", "nao"]
          }
        }
} as const
