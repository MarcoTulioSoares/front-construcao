export interface LoginRequest {
  login: string
  senha: string
}

export interface LoginResponse {
  token: string
  tipo: string
  expiraEm: string
}

export interface CreateUserRequest {
  nome: string
  login: string
  senha: string
  ativo?: boolean
}

export interface FilialResumo {
  idFilial: number
  nome: string
  login: string
  ativo: boolean
}

export interface FilialDetalhe {
  idFilial: number
  nome: string
  ferramentas: FerramentaDTO[]
  materiais: MaterialConstrucaoDTO[]
}

export interface FerramentaDTO {
  codFerramenta: number
  codigoProduto: string
  valor: number
  marca?: string
  nome: string
  qtdPacote?: number
  filial?: FilialResumo | null
}

export interface MaterialConstrucaoDTO {
  codMaterial: number
  codigoProduto: string
  valor: number
  cor?: string
  nome: string
  materiaPrima?: string
  filial?: FilialResumo | null
}
