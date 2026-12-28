import { useRef, useState, type FormEvent } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { apagarPasseio, friendlyError, salvarClima, salvarPasseio, type CamposPasseio } from '../data/api'
import { buscarClima } from '../data/clima'
import { linkMaps } from '../domain/agenda'
import { foraDaEpoca, mesesPorExtenso, sugerirData } from '../domain/epoca'
import { anoPadrao, jaPassou, moverPeriodo, precoInvalido } from '../domain/formulario'
import { destinoNovo } from '../domain/listas'
import { MESES, MESES_CURTOS, TIPOS } from '../domain/labels'
import { parseValor } from '../domain/money'
import type { Custo, Passeio, Quando, Tipo } from '../domain/types'
import Icone from '../components/Icone'
import CampoData from '../components/CampoData'
import { movimentoReduzido } from '../lib/transicao'

type Bloco = 'valor' | 'extra' | 'link' | 'local' | 'epoca' | 'nota'
interface Linha { nome: string; valor: string; por: 'pessoa' | 'grupo' }

const NOMES_BLOCO: Record<Bloco, string> = {
  valor: 'Valor', extra: 'Não incluso', link: 'Link', local: 'Local', epoca: 'Melhor época', nota: 'Anotação',
}

const paraLinha = (c: Custo): Linha => ({ nome: c.nome, valor: c.valor ? String(c.valor).replace('.', ',') : '', por: c.por })

function comProtocolo(url: string): string {
  const u = url.trim()
  return /^https?:\/\//i.test(u) ? u : `https://${u}`
}

export default function Formulario({ g, passeio, onFechar, onApagado, onSalvo }: {
  g: EstadoGrupo; passeio: Passeio | null; onFechar: () => void; onApagado: () => void; onSalvo: (id: string) => void
}) {
  const p = passeio
  // Com várias listas, o passeio novo mostra para qual lista vai.
  const destino = p ? null : destinoNovo(g.listas, g.grupo!.id)
  const anoHoje = Number(g.hoje.slice(0, 4))
  const [nome, setNome] = useState(p?.nome ?? '')
  const [tipo, setTipo] = useState<Tipo | null>(p?.tipo ?? null)
  const [quando, setQuando] = useState<Quando>(p?.quando ?? 'sem_data')
  const [mes, setMes] = useState(p?.data ? Number(p.data.slice(5, 7)) : Number(g.hoje.slice(5, 7)))
  const [ano, setAno] = useState(p?.data ? Number(p.data.slice(0, 4)) : anoHoje)
  // Num passeio novo, o ano acompanha o mês escolhido até alguém mexer nele.
  const [anoEscolhido, setAnoEscolhido] = useState(p?.quando === 'mes')
  const [dia, setDia] = useState(p?.quando === 'dia' && p.data ? p.data : '')
  const [variosDias, setVariosDias] = useState(!!p?.data_fim)
  const [diaFim, setDiaFim] = useState(p?.data_fim ?? '')
  const [pessoas, setPessoas] = useState(p?.pessoas ?? 2)
  const [internacional, setInternacional] = useState(p?.internacional ?? false)
  const [valores, setValores] = useState<Linha[]>(() => {
    const v = p?.custos.filter((c) => c.tipo === 'valor').map(paraLinha) ?? []
    return v.length ? v : [{ nome: '', valor: '', por: 'pessoa' }]
  })
  const [inclui, setInclui] = useState(p?.inclui.join(', ') ?? '')
  const [extras, setExtras] = useState<Linha[]>(() => {
    const e = p?.custos.filter((c) => c.tipo === 'extra').map(paraLinha) ?? []
    return e.length ? e : [{ nome: '', valor: '', por: 'pessoa' }]
  })
  const [links, setLinks] = useState(p?.links.length ? p.links : [{ url: '', titulo: '' }])
  const [local, setLocal] = useState(p?.local ?? '')
  const [melhores, setMelhores] = useState<number[]>(p?.melhor_meses ?? [])
  const [anotacao, setAnotacao] = useState(p?.anotacao ?? '')
  const [blocos, setBlocos] = useState<Set<Bloco>>(() => {
    const b = new Set<Bloco>()
    if (p?.custos.some((c) => c.tipo === 'valor') || p?.inclui.length) b.add('valor')
    if (p?.custos.some((c) => c.tipo === 'extra')) b.add('extra')
    if (p?.links.length) b.add('link')
    if (p?.local) b.add('local')
    if (p?.melhor_meses.length) b.add('epoca')
    if (p?.anotacao) b.add('nota')
    return b
  })
  // Só anima o que for aberto ou acrescentado depois que a tela abriu.
  const [novos, setNovos] = useState<Set<Bloco>>(() => new Set())
  const [saindo, setSaindo] = useState<Set<Bloco>>(() => new Set())
  const inicio = useRef({ valores: valores.length, extras: extras.length, links: links.length })
  const [ocupado, setOcupado] = useState(false)
  const [confirmarApagar, setConfirmarApagar] = useState(false)
  const [erro, setErro] = useState('')
  const [confirmarPassado, setConfirmarPassado] = useState('')

  const dataAtual: string | null =
    quando === 'mes' ? `${ano}-${String(mes).padStart(2, '0')}-01` : quando === 'dia' && dia ? dia : null
  const fora = foraDaEpoca({ quando, data: dataAtual, melhor_meses: melhores })
  const sugestao = fora ? sugerirData({ quando, data: dataAtual, melhor_meses: melhores }, g.hoje) : null

  const sem = (s: Set<Bloco>, b: Bloco) => { const n = new Set(s); n.delete(b); return n }
  const abrir = (b: Bloco) => {
    setBlocos((s) => new Set(s).add(b))
    setNovos((s) => new Set(s).add(b))
    setSaindo((s) => sem(s, b))
  }
  // O bloco sai dos dados na hora; fica na tela só o tempo de recolher.
  const fechar = (b: Bloco) => {
    setBlocos((s) => sem(s, b))
    if (movimentoReduzido()) return
    setSaindo((s) => new Set(s).add(b))
    window.setTimeout(() => setSaindo((s) => sem(s, b)), 180)
  }
  const naTela = (b: Bloco) => blocos.has(b) || saindo.has(b)
  const classeBloco = (b: Bloco) => `bloco${saindo.has(b) ? ' saindo' : novos.has(b) ? ' novo' : ''}`
  const anos = Array.from(new Set([ano, anoHoje, anoHoje + 1, anoHoje + 2, anoHoje + 3])).sort()

  function aplicarSugestao() {
    if (!sugestao) return
    if (quando === 'mes') {
      setMes(Number(sugestao.slice(5, 7)))
      setAno(Number(sugestao.slice(0, 4)))
    } else {
      const novo = moverPeriodo(dia, variosDias ? diaFim : '', sugestao)
      setDia(novo.dia)
      setDiaFim(novo.diaFim)
    }
  }

  function custos(linhas: Linha[], tipoCusto: Custo['tipo']): Custo[] {
    return linhas
      .map((l) => ({ nome: l.nome.trim(), valor: parseValor(l.valor), por: l.por, tipo: tipoCusto }))
      .filter((c) => c.nome || c.valor)
      .map((c) => ({ ...c, nome: c.nome || (tipoCusto === 'valor' ? 'Valor' : 'Item') }))
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!nome.trim()) return setErro('Dê um nome para o passeio.')
    if (quando === 'dia' && !dia) return setErro('Escolha o dia do passeio.')
    if (quando === 'dia' && variosDias && diaFim && diaFim < dia) return setErro('O último dia precisa ser depois do primeiro.')
    const ilegivel = [...(blocos.has('valor') ? valores : []), ...(blocos.has('extra') ? extras : [])].find((l) => precoInvalido(l.valor))
    if (ilegivel) return setErro(`Não entendi o preço “${ilegivel.valor.trim()}”. Escreva só o número, como 199 ou 199,90.`)
    const campos: CamposPasseio = {
      grupo_id: g.grupo!.id,
      nome: nome.trim(),
      tipo: tipo ?? 'outro',
      quando,
      data: dataAtual,
      data_fim: quando === 'dia' && variosDias && diaFim && diaFim !== dia ? diaFim : null,
      pessoas,
      internacional: tipo === 'viagem' && internacional,
      custos: [
        ...(blocos.has('valor') ? custos(valores, 'valor') : []),
        ...(blocos.has('extra') ? custos(extras, 'extra') : []),
      ],
      inclui: blocos.has('valor') ? inclui.split(',').map((t) => t.trim()).filter(Boolean) : [],
      links: blocos.has('link')
        ? links.filter((l) => l.url.trim()).map((l) => ({ url: comProtocolo(l.url), titulo: l.titulo.trim() }))
        : [],
      local: blocos.has('local') && local.trim() ? local.trim() : null,
      melhor_meses: blocos.has('epoca') ? [...melhores].sort((a, b) => a - b) : [],
      clima: blocos.has('local') && local.trim() === (p?.local ?? '') ? p?.clima ?? null : null,
      anotacao: blocos.has('nota') && anotacao.trim() ? anotacao.trim() : null,
    }
    // Um passeio que já acabou sai das listas; confirma antes de guardar assim.
    const mudouData = !p || p.quando !== campos.quando || p.data !== campos.data || (p.data_fim ?? null) !== campos.data_fim
    const chaveData = `${campos.quando}|${campos.data}|${campos.data_fim}`
    if (mudouData && jaPassou(campos, g.hoje) && confirmarPassado !== chaveData) {
      setConfirmarPassado(chaveData)
      return setErro('Essa data já passou, e o passeio não vai aparecer nas listas. Confira o ano, ou toque em Salvar de novo para guardar assim mesmo.')
    }
    setOcupado(true)
    setErro('')
    try {
      const salvo = await salvarPasseio(campos, p?.id)
      if (campos.local && !campos.clima) {
        // O clima vem depois, sem segurar quem está salvando.
        void buscarClima(campos.local, campos.internacional)
          .then((c) => (c ? salvarClima(salvo.id, c).then(g.reload) : undefined))
          .catch(() => {})
      }
      await g.reload()
      onSalvo(salvo.id)
    } catch (err) {
      setErro(friendlyError(err))
      setOcupado(false)
    }
  }

  async function apagar() {
    if (!p) return
    if (!confirmarApagar) return setConfirmarApagar(true)
    setOcupado(true)
    try {
      await apagarPasseio(p.id)
      await g.reload()
      onApagado()
    } catch (err) {
      setErro(friendlyError(err))
      setOcupado(false)
    }
  }

  const topoBloco = (b: Bloco) => (
    <div className="bloco-topo">
      <h2>{NOMES_BLOCO[b]}</h2>
      <button type="button" className="icone-botao" aria-label={`Remover ${NOMES_BLOCO[b].toLowerCase()}`} onClick={() => fechar(b)}><Icone nome="fechar" tamanho={18} espessura={2.2} /></button>
    </div>
  )

  const linhasCusto = (linhas: Linha[], set: (l: Linha[]) => void, rotulo: string, exemplo: string, jaTinha: number) => (
    <>
      {linhas.map((l, i) => (
        <div key={i} className={`cartao-lista${i >= jaTinha ? ' linha-nova' : ''}`} style={{ gap: 6 }}>
          <div className="linha-custo">
            <input className="entrada" aria-label={`${rotulo} ${i + 1}: o que é`} placeholder={exemplo} value={l.nome}
              onChange={(e) => set(linhas.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))} />
            <input className="entrada" aria-label={`${rotulo} ${i + 1}: preço em reais`} inputMode="decimal" placeholder="R$" value={l.valor}
              onChange={(e) => set(linhas.map((x, j) => (j === i ? { ...x, valor: e.target.value } : x)))} />
          </div>
          <div className="segmentos" role="group" aria-label={`${rotulo} ${i + 1}: preço por`}>
            <button type="button" aria-pressed={l.por === 'pessoa'} onClick={() => set(linhas.map((x, j) => (j === i ? { ...x, por: 'pessoa' } : x)))}>Por pessoa</button>
            <button type="button" aria-pressed={l.por === 'grupo'} onClick={() => set(linhas.map((x, j) => (j === i ? { ...x, por: 'grupo' } : x)))}>Total</button>
          </div>
        </div>
      ))}
      <button type="button" className="botao-mais" onClick={() => set([...linhas, { nome: '', valor: '', por: 'pessoa' }])}><Icone nome="mais" tamanho={18} espessura={2.4} />Outra linha</button>
    </>
  )

  const fechados = (Object.keys(NOMES_BLOCO) as Bloco[]).filter((b) => !blocos.has(b))

  return (
    <main className="app sem-abas">
      <div className="barra-volta">
        <button type="button" className="voltar" onClick={onFechar}>Cancelar</button>
        <strong style={{ fontSize: 17 }}>{p ? 'Editar passeio' : 'Novo passeio'}</strong>
        <span style={{ width: 86 }} />
      </div>
      {destino && <p className="destino-lista">Vai para a lista <strong>{destino}</strong></p>}

      <form className="form" onSubmit={salvar}>
        <label className="campo">
          <span>Nome <span className="pequeno" style={{ fontWeight: 500 }}>· obrigatório</span></span>
          <input className="entrada" placeholder="Ex.: Bate-volta Ilhabela" maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>

        <fieldset>
          <legend>Tipo</legend>
          <div className="chips">
            {TIPOS.map((t) => (
              <button key={t.id} type="button" className="chip-opcao" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>{t.nome}</button>
            ))}
          </div>
          {tipo === 'viagem' && (
            <label className="check" style={{ marginTop: 8 }}>
              <input type="checkbox" checked={internacional} onChange={(e) => setInternacional(e.target.checked)} />
              Viagem internacional (aviso 10 meses antes)
            </label>
          )}
        </fieldset>

        <fieldset>
          <legend>Quando</legend>
          <div className="segmentos" role="group" aria-label="Quando">
            <button type="button" aria-pressed={quando === 'sem_data'} onClick={() => setQuando('sem_data')}>Sem data</button>
            <button type="button" aria-pressed={quando === 'mes'} onClick={() => setQuando('mes')}>Só o mês</button>
            <button type="button" aria-pressed={quando === 'dia'} onClick={() => setQuando('dia')}>Dia certo</button>
          </div>
          {quando === 'sem_data' && <p className="pequeno" style={{ margin: '8px 0 0' }}>Sem data, o passeio fica em “Algum dia” até vocês escolherem.</p>}
          {quando === 'mes' && (
            <div className="linha-custo" style={{ gridTemplateColumns: 'minmax(0, 1fr) 110px', marginTop: 10 }}>
              <select className="entrada" aria-label="Mês" value={mes} onChange={(e) => {
                const m = Number(e.target.value)
                setMes(m)
                if (!anoEscolhido) setAno(anoPadrao(m, g.hoje))
              }}>
                {MESES.map((m, i) => <option key={m} value={i + 1}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
              </select>
              <select className="entrada" aria-label="Ano" value={ano} onChange={(e) => { setAno(Number(e.target.value)); setAnoEscolhido(true) }}>
                {anos.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          )}
          {quando === 'dia' && (
            <div className="cartao-lista" style={{ marginTop: 10, gap: 8 }}>
              <CampoData rotulo="Dia do passeio" valor={dia} onMudar={setDia} />
              <label className="check">
                <input type="checkbox" checked={variosDias} onChange={(e) => setVariosDias(e.target.checked)} />
                Mais de um dia
              </label>
              {variosDias && (
                <div className="campo">
                  <span aria-hidden="true">Último dia</span>
                  <CampoData rotulo="Último dia" dica="Escolher o último dia" valor={diaFim} onMudar={setDiaFim} min={dia || undefined} />
                </div>
              )}
            </div>
          )}
        </fieldset>

        {naTela('valor') && (
          <section className={classeBloco('valor')}>
            {topoBloco('valor')}
            {linhasCusto(valores, setValores, 'Valor', 'Pacote, passagem, ingresso…', inicio.current.valores)}
            <label className="campo">
              <span style={{ fontWeight: 600 }}>Inclui <span className="pequeno" style={{ fontWeight: 500 }}>(separe com vírgula)</span></span>
              <input className="entrada" placeholder="transporte, monitor" value={inclui} onChange={(e) => setInclui(e.target.value)} />
            </label>
            <div className="linha-valor" style={{ alignItems: 'center' }}>
              <span style={{ fontWeight: 600 }}>Pessoas</span>
              <div className="passos">
                <button type="button" aria-label="Menos uma pessoa" onClick={() => setPessoas(Math.max(1, pessoas - 1))}>−</button>
                <output aria-live="polite">{pessoas}</output>
                <button type="button" aria-label="Mais uma pessoa" onClick={() => setPessoas(Math.min(50, pessoas + 1))}>+</button>
              </div>
            </div>
          </section>
        )}

        {naTela('extra') && (
          <section className={classeBloco('extra')}>
            {topoBloco('extra')}
            {linhasCusto(extras, setExtras, 'Não incluso', 'Almoço, passeio de escuna…', inicio.current.extras)}
          </section>
        )}

        {naTela('link') && (
          <section className={classeBloco('link')}>
            {topoBloco('link')}
            {links.map((l, i) => (
              <div key={i} className={`cartao-lista${i >= inicio.current.links ? ' linha-nova' : ''}`} style={{ gap: 6 }}>
                <input className="entrada" type="url" inputMode="url" aria-label={`Link ${i + 1}: endereço`} placeholder="Cole o link do vídeo ou do site" value={l.url}
                  onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                <input className="entrada" aria-label={`Link ${i + 1}: nome`} placeholder="Nome do link (opcional)" value={l.titulo}
                  onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, titulo: e.target.value } : x)))} />
              </div>
            ))}
            <button type="button" className="botao-mais" onClick={() => setLinks([...links, { url: '', titulo: '' }])}><Icone nome="mais" tamanho={18} espessura={2.4} />Outro link</button>
          </section>
        )}

        {naTela('local') && (
          <section className={classeBloco('local')}>
            {topoBloco('local')}
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="entrada" aria-label="Cidade ou endereço" placeholder="Ex.: Holambra, SP" maxLength={120} value={local} onChange={(e) => setLocal(e.target.value)} />
              {local.trim() && <a className="botao-pequeno" href={linkMaps(local.trim())} target="_blank" rel="noopener noreferrer">Ver no Maps</a>}
            </div>
            <p className="pequeno" style={{ margin: 0 }}>Com o local, o app mostra a chuva média de cada mês.</p>
          </section>
        )}

        {naTela('epoca') && (
          <section className={classeBloco('epoca')}>
            {topoBloco('epoca')}
            <p className="pequeno" style={{ margin: 0 }}>Toque nos meses em que o lugar fica melhor.</p>
            <div className="meses">
              {MESES_CURTOS.map((m, i) => {
                const n = i + 1
                const marcado = melhores.includes(n)
                const doPasseio = dataAtual ? Number(dataAtual.slice(5, 7)) === n : false
                return (
                  <button key={m} type="button" aria-pressed={marcado} aria-label={`${MESES[i]}${marcado ? ', melhor época' : ''}${doPasseio ? ', mês do passeio' : ''}`}
                    onClick={() => setMelhores(marcado ? melhores.filter((x) => x !== n) : [...melhores, n])}>
                    {m}
                    {doPasseio && <span className="pino" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
            {fora && (
              <div className="faixa-epoca" role="status">
                <span style={{ display: 'flex', gap: 10 }}>
                  <span style={{ color: 'var(--aviso-tinta)' }}><Icone nome="aviso" tamanho={22} espessura={2.2} /></span>
                  <span><strong>{MESES[mes - 1] && dataAtual ? `${MESES[Number(dataAtual.slice(5, 7)) - 1].charAt(0).toUpperCase()}${MESES[Number(dataAtual.slice(5, 7)) - 1].slice(1)} está fora da melhor época.` : ''}</strong> Melhor ir em {mesesPorExtenso(melhores)}.</span>
                </span>
                {sugestao && <button type="button" onClick={aplicarSugestao}>Mudar para {MESES[Number(sugestao.slice(5, 7)) - 1]}</button>}
              </div>
            )}
            {!fora && dataAtual && melhores.length > 0 && (
              <div className="faixa-ok" role="status"><Icone nome="ok" tamanho={22} espessura={2.4} /><span><strong>Boa escolha:</strong> o mês do passeio está na melhor época.</span></div>
            )}
          </section>
        )}

        {naTela('nota') && (
          <section className={classeBloco('nota')}>
            {topoBloco('nota')}
            <textarea className="entrada" aria-label="Anotação" maxLength={2000} placeholder="Horário de saída, o que levar…" value={anotacao} onChange={(e) => setAnotacao(e.target.value)} />
          </section>
        )}

        {fechados.length > 0 && (
          <section className="cartao-lista">
            <div>
              <h2 style={{ margin: 0, fontSize: 17 }}>Mais informações</h2>
              <p className="pequeno" style={{ margin: '2px 0 0' }}>Tudo opcional. Adicione só o que fizer sentido.</p>
            </div>
            <div className="grade-mais">
              {fechados.map((b) => (
                <button key={b} type="button" className="botao-mais" onClick={() => abrir(b)}><Icone nome="mais" tamanho={18} espessura={2.4} />{NOMES_BLOCO[b]}</button>
              ))}
            </div>
          </section>
        )}

        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao" disabled={ocupado}>Salvar passeio</button>
        {p && (
          <button type="button" className="botao perigo" disabled={ocupado} onClick={apagar}>
            {confirmarApagar ? 'Toque de novo para apagar de vez' : 'Apagar passeio'}
          </button>
        )}
      </form>
    </main>
  )
}
