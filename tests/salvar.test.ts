import { describe, expect, it } from 'vitest'
import { paraSalvar } from '../src/domain/salvar'

describe('o que vai para o banco ao salvar', () => {
  const campos = { grupo_id: 'lista-aberta', nome: 'Ilhabela' }
  it('passeio novo vai para a lista aberta', () => {
    expect(paraSalvar(campos)).toEqual({ grupo_id: 'lista-aberta', nome: 'Ilhabela' })
  })
  it('editar nunca troca a lista do passeio', () => {
    expect(paraSalvar(campos, 'p1')).toEqual({ nome: 'Ilhabela' })
  })
})
