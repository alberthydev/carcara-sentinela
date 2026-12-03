<script setup lang="ts">
import { computed, nextTick, ref, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import {
  ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, Camera, CarFront, ClipboardCheck, History,
  RotateCcw, ScanLine, ShieldAlert, ShieldCheck, Ticket,
} from 'lucide-vue-next'
import logo from '../assets/img/carcara.png'
import capturaDia from '../assets/demo-banca/captura-dia.jpg'
import capturaRevisao from '../assets/demo-banca/celular-simulado.jpg'
import capturaVisita from '../assets/demo-banca/dois-veiculos.png'
import capturaPedestre from '../assets/demo-banca/pedestre.png'

defineProps<{ dentroDoSistema?: boolean }>()

const cenarios = [
  {
    id: 'reconhecida', nome: 'Placa reconhecida', resumo: 'Entrada de veículo cadastrado',
    icone: ScanLine, imagem: capturaDia, alt: 'Carro e placa fictícia ABC1234 identificados na imagem de bancada',
  },
  {
    id: 'revisao', nome: 'Leitura inconclusiva', resumo: 'Conferência pela portaria',
    icone: ClipboardCheck, imagem: capturaRevisao, alt: 'Recorte de placa com compressão simulada e leitura inconclusiva',
  },
  {
    id: 'visita', nome: 'Visita agendada', resumo: 'Entrada vinculada a uma visita',
    icone: Ticket, imagem: capturaVisita, alt: 'Dois veículos de bancada com placas fictícias',
  },
  {
    id: 'pedestre', nome: 'Placa sem veículo', resumo: 'Descarte de uma detecção',
    icone: ShieldAlert, imagem: capturaPedestre, alt: 'Desenho de pedestre segurando uma placa, sem veículo',
  },
] as const

type Cenario = typeof cenarios[number]
type Registro = {
  id: number
  placa: string
  tipo: 'Entrada' | 'Saída'
  origem: 'Leitura automática' | 'Portaria' | 'Visita agendada'
  horario: string
}
type Resultado = { tom: 'neutro' | 'sucesso' | 'atencao'; titulo: string; mensagem: string }

const roteiro = [
  {
    titulo: 'Uma entrada de rotina',
    explicacao: 'A placa cadastrada gera uma entrada automática. Confira o registro e o total de veículos no pátio.',
    acao: cenarios[0],
  },
  {
    titulo: 'A mesma leitura chega de novo',
    explicacao: 'O evento é reenviado. Compare o histórico e a ocupação com o passo anterior.',
    acao: 'reenviar',
  },
  {
    titulo: 'A portaria decide quando há dúvida',
    explicacao: 'A leitura da saída ficou inconclusiva. Confira o recorte e confirme o movimento para concluir o atendimento.',
    acao: cenarios[1],
  },
  {
    titulo: 'Uma placa sozinha não é uma passagem',
    explicacao: 'A imagem mostra uma placa sem veículo. Confira que o histórico continua igual.',
    acao: cenarios[3],
  },
  {
    titulo: 'Uma visita chega ao campus',
    explicacao: 'A entrada fica vinculada à visita agendada. O histórico mostra a origem de cada movimento.',
    acao: cenarios[2],
  },
] as const

const inicial: Resultado = {
  tom: 'neutro',
  titulo: 'Aguardando simulação',
  mensagem: 'Escolha um cenário para acompanhar o que chega ao histórico.',
}
const cenario = shallowRef<Cenario>(cenarios[0])
const registros = ref<Registro[]>([])
const ultimoEvento = ref<Registro>()
const resultado = shallowRef<Resultado>(inicial)
const aguardandoRevisao = ref(false)
const placaConferida = ref('')
const erroPlaca = ref('')
const indiceEtapa = ref<number | null>(null)
const simulacao = ref<HTMLElement>()
const piloto = ref<HTMLElement>()
const etapaAtual = computed(() => indiceEtapa.value === null ? undefined : roteiro[indiceEtapa.value])
const ultimaEtapa = computed(() => indiceEtapa.value === roteiro.length - 1)
let idEvento = 0

const noPatio = computed(() => {
  const movimentos = new Map(registros.value.slice().reverse().map(registro => [registro.placa, registro.tipo]))
  return [...movimentos.values()].filter(tipo => tipo === 'Entrada').length
})
const placaNormalizada = computed(() => placaConferida.value.toUpperCase().replace(/[\s-]/g, ''))
const movimentoRevisao = computed(() => estaNoPatio(placaNormalizada.value) ? 'Saída' : 'Entrada')

function estaNoPatio(placa: string) {
  return registros.value.find(registro => registro.placa === placa)?.tipo === 'Entrada'
}

function registrar(registro: Registro) {
  if (registros.value.some(item => item.id === registro.id)) {
    resultado.value = {
      tom: 'atencao', titulo: 'Evento duplicado ignorado',
      mensagem: `O evento de ${registro.placa} já está no histórico.`,
    }
    return
  }
  if (registro.tipo === 'Entrada' && estaNoPatio(registro.placa)) {
    resultado.value = {
      tom: 'atencao', titulo: 'Veículo já está no pátio',
      mensagem: `A placa ${registro.placa} já tem uma entrada em aberto.`,
    }
    return
  }

  ultimoEvento.value = registro
  registros.value.unshift(registro)
  resultado.value = {
    tom: 'sucesso',
    titulo: `${registro.tipo} registrada`,
    mensagem: `${registro.placa} · ${registro.origem}`,
  }
}

function novoRegistro(placa: string, tipo: Registro['tipo'], origem: Registro['origem']) {
  registrar({
    id: ++idEvento,
    placa, tipo, origem,
    horario: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  })
}

function simular(selecao: Cenario) {
  cenario.value = selecao
  aguardandoRevisao.value = false
  erroPlaca.value = ''

  switch (selecao.id) {
    case 'reconhecida':
      novoRegistro('ABC1234', 'Entrada', 'Leitura automática')
      break
    case 'revisao':
      placaConferida.value = 'ABC1234'
      aguardandoRevisao.value = true
      resultado.value = {
        tom: 'atencao', titulo: 'Leitura aguardando confirmação',
        mensagem: 'Confira a placa na imagem e confirme o movimento para incluí-lo no histórico.',
      }
      break
    case 'visita':
      novoRegistro('ABC1D23', 'Entrada', 'Visita agendada')
      break
    case 'pedestre':
      resultado.value = {
        tom: 'atencao', titulo: 'Detecção descartada',
        mensagem: 'A câmera encontrou uma placa sem veículo. O histórico continua igual.',
      }
  }
}

function confirmarRevisao() {
  if (!aguardandoRevisao.value) return
  if (!/^[A-Z]{3}\d(?:\d{3}|[A-Z]\d{2})$/.test(placaNormalizada.value)) {
    erroPlaca.value = 'Use uma placa no formato ABC1234 ou ABC1D23.'
    return
  }

  novoRegistro(placaNormalizada.value, movimentoRevisao.value, 'Portaria')
  aguardandoRevisao.value = false
  erroPlaca.value = ''
}

function descartarRevisao() {
  aguardandoRevisao.value = false
  erroPlaca.value = ''
  resultado.value = {
    tom: 'neutro', titulo: 'Revisão descartada', mensagem: 'O histórico continua igual.',
  }
}

function reenviar() {
  if (!ultimoEvento.value || aguardandoRevisao.value) return
  registrar(ultimoEvento.value)
}

function reiniciar() {
  indiceEtapa.value = null
  cenario.value = cenarios[0]
  registros.value = []
  ultimoEvento.value = undefined
  resultado.value = inicial
  aguardandoRevisao.value = false
  placaConferida.value = ''
  erroPlaca.value = ''
  idEvento = 0
}

async function mostrar(alvo?: HTMLElement) {
  await nextTick()
  alvo?.focus({ preventScroll: true })
  alvo?.scrollIntoView?.({ block: 'start' })
}

function abrirEtapa(indice: number) {
  const etapa = roteiro[indice]
  if (!etapa) {
    indiceEtapa.value = null
    mostrar(piloto.value)
    return
  }
  indiceEtapa.value = indice
  if (etapa.acao === 'reenviar') reenviar()
  else simular(etapa.acao)
}

function iniciarApresentacao() {
  reiniciar()
  abrirEtapa(0)
  mostrar(simulacao.value)
}

function explorarCenarios() {
  indiceEtapa.value = null
  mostrar(simulacao.value)
}

function avancarApresentacao() {
  if (indiceEtapa.value === null || aguardandoRevisao.value) return
  abrirEtapa(indiceEtapa.value + 1)
}
</script>

<template>
  <div class="demo">
    <header class="topo">
      <div class="limite topo-conteudo">
        <div class="marca">
          <img :src="logo" alt="" width="42" height="42" />
          <span>Carcará <strong>Sentinela</strong></span>
        </div>
        <div class="acoes-topo">
          <RouterLink v-if="dentroDoSistema" :to="{ name: 'Interno' }" class="botao discreto">
            <ArrowLeft :size="16" aria-hidden="true" />
            Voltar ao painel
          </RouterLink>
          <button type="button" class="botao discreto" @click="reiniciar">
            <RotateCcw :size="16" aria-hidden="true" />
            Reiniciar demo
          </button>
        </div>
      </div>
    </header>

    <main class="limite">
      <section class="abertura" aria-labelledby="titulo-demo">
        <div>
          <p class="contexto">Demonstração de produto</p>
          <h1 id="titulo-demo" class="font-serif">Controle de acesso veicular para campi</h1>
          <p class="subtitulo">
            Em horários de pico, a portaria precisa conferir veículos e manter um histórico confiável.
            O Carcará registra passagens identificadas e encaminha leituras incertas para a equipe decidir.
          </p>
          <div class="abertura-acoes">
            <button class="botao primaria" type="button" @click="iniciarApresentacao">
              Iniciar apresentação <ArrowRight :size="17" aria-hidden="true" />
            </button>
            <button class="botao discreto" type="button" @click="explorarCenarios">
              Explorar cenários
            </button>
          </div>
          <p class="nota-bancada">Simulação com placas fictícias e imagens de bancada.</p>
        </div>
        <figure class="abertura-captura">
          <img :src="capturaDia" alt="Captura de bancada com o veículo localizado e a placa ampliada" />
          <figcaption>Captura de bancada · veículo identificado e placa ampliada</figcaption>
        </figure>
      </section>

      <section ref="simulacao" class="simulacao" tabindex="-1" aria-labelledby="titulo-simulacao">
        <div class="simulacao-topo">
          <div>
            <h2 id="titulo-simulacao" class="font-serif">A portaria em ação</h2>
            <p v-if="!etapaAtual" class="subtitulo">Escolha um caso para acompanhar a decisão e o que entra no histórico.</p>
          </div>
          <div class="indicador" aria-label="Veículos no pátio">
            <CarFront :size="21" aria-hidden="true" />
            <div><strong>{{ noPatio }}</strong><span>Veículos no pátio</span></div>
          </div>
        </div>

        <div class="grade">
          <section class="cartao camera" aria-labelledby="titulo-camera">
            <div class="cabecalho-cartao">
              <h2 id="titulo-camera"><Camera :size="20" aria-hidden="true" /> Câmera da portaria</h2>
              <span class="etiqueta">Imagem de bancada</span>
            </div>
            <figure>
              <img :src="cenario.imagem" :alt="cenario.alt" />
            </figure>
            <div class="resultado" :data-tom="resultado.tom">
              <div class="resultado-conteudo" role="status">
                <component :is="resultado.tom === 'sucesso' ? ShieldCheck : resultado.tom === 'atencao' ? ShieldAlert : ScanLine"
                  :size="24" aria-hidden="true" />
                <div><strong>{{ resultado.titulo }}</strong><p>{{ resultado.mensagem }}</p></div>
              </div>
              <form v-if="aguardandoRevisao" class="revisao" @submit.prevent="confirmarRevisao">
                <label for="placa-revisao">Placa conferida</label>
                <div class="revisao-acoes">
                  <input id="placa-revisao" v-model="placaConferida" spellcheck="false" autocomplete="off"
                    :readonly="!!etapaAtual"
                    maxlength="9" :aria-invalid="!!erroPlaca" :aria-describedby="erroPlaca ? 'erro-placa' : undefined"
                    @input="erroPlaca = ''" />
                  <button class="botao primaria" type="submit">Confirmar {{ movimentoRevisao.toLowerCase() }}</button>
                  <button class="botao discreto" type="button" @click="descartarRevisao">Descartar</button>
                </div>
                <p v-if="erroPlaca" id="erro-placa" class="erro" role="alert">{{ erroPlaca }}</p>
              </form>
            </div>
          </section>

          <section v-if="etapaAtual" class="cartao roteiro" aria-labelledby="titulo-roteiro">
            <p class="contexto">Etapa {{ (indiceEtapa ?? 0) + 1 }} de {{ roteiro.length }}</p>
            <div aria-live="polite">
              <h2 id="titulo-roteiro">{{ etapaAtual.titulo }}</h2>
              <p>{{ etapaAtual.explicacao }}</p>
            </div>
            <div class="roteiro-acoes">
              <button type="button" class="botao primaria" :disabled="aguardandoRevisao" @click="avancarApresentacao">
                {{ ultimaEtapa ? 'Ver próximos passos' : 'Avançar' }}
                <ArrowRight :size="17" aria-hidden="true" />
              </button>
              <button type="button" class="botao discreto" @click="indiceEtapa = null">Sair do roteiro</button>
            </div>
          </section>

          <section v-else class="cartao painel" aria-labelledby="titulo-cenarios">
            <div class="cabecalho-cartao">
              <h2 id="titulo-cenarios">Cenários de acesso</h2>
            </div>
            <div class="cenarios">
              <button v-for="opcao in cenarios" :key="opcao.id" type="button" class="cenario"
                :class="{ atual: resultado !== inicial && cenario.id === opcao.id }" @click="simular(opcao)">
                <span class="icone"><component :is="opcao.icone" :size="20" aria-hidden="true" /></span>
                <span class="cenario-texto"><strong>{{ opcao.nome }}</strong><span>{{ opcao.resumo }}</span></span>
                <ArrowRight class="seta" :size="16" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>

        <section class="cartao historico" aria-labelledby="titulo-historico">
          <div class="cabecalho-cartao">
            <h2 id="titulo-historico"><History :size="20" aria-hidden="true" /> Histórico de acessos
              <span class="contagem" :aria-label="`${registros.length} ${registros.length === 1 ? 'registro' : 'registros'}`">
                {{ registros.length }}
              </span>
            </h2>
            <button v-if="!etapaAtual" type="button" class="botao discreto" :disabled="!ultimoEvento || aguardandoRevisao" @click="reenviar">
              <RotateCcw :size="15" aria-hidden="true" />
              Reenviar último evento
            </button>
          </div>
          <p v-if="!registros.length" class="vazio">Os acessos confirmados aparecem aqui.</p>
          <div v-else class="tabela-scroll">
            <table>
              <thead><tr><th>Placa</th><th>Movimento</th><th>Origem</th><th>Horário</th></tr></thead>
              <tbody>
                <tr v-for="registro in registros" :key="registro.id">
                  <td><span class="placa">{{ registro.placa }}</span></td>
                  <td><span class="movimento" :data-tipo="registro.tipo">
                    <component :is="registro.tipo === 'Entrada' ? ArrowDownLeft : ArrowUpRight" :size="15" aria-hidden="true" />
                    {{ registro.tipo }}
                  </span></td>
                  <td>{{ registro.origem }}</td>
                  <td>{{ registro.horario }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </section>

      <section ref="piloto" class="piloto" tabindex="-1" aria-labelledby="titulo-piloto">
        <h2 id="titulo-piloto" class="font-serif">O que um piloto precisa validar</h2>
        <p class="subtitulo">
          Em um portão do campus, a equipe pode comparar o Carcará com a operação atual antes de ampliar o uso.
          O piloto pode partir de câmeras com leitura de placas ou de uma fonte de vídeo para visão computacional.
        </p>
        <ul class="piloto-lista">
          <li><strong>Tempo de atendimento</strong><p>Medir quanto tempo a portaria leva por passagem e em horários de pico.</p></li>
          <li><strong>Qualidade dos registros</strong><p>Contar leituras corretas, revisões manuais e registros indevidos.</p></li>
          <li><strong>Operação no campus</strong><p>Verificar as câmeras disponíveis e acompanhar a equipe nos casos que exigem conferência.</p></li>
        </ul>
      </section>

      <footer class="creditos">
        Imagens de bancada com placas fictícias.
        <a href="https://commons.wikimedia.org/wiki/File:Fiat_500_front_20080621.jpg" target="_blank" rel="noopener noreferrer">
          Foto original de Rudolf Stricker
        </a>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.demo {
  --papel: #fff;
  --tinta: #1e0d01;
  --suave: #4b5563;
  --borda: #e5e7eb;
  --acento: #8a3b09;
  background: var(--papel);
  color: var(--tinta);
  min-height: 100dvh;
  font-family: system-ui, sans-serif;
}
.limite { max-width: 1344px; margin-inline: auto; padding-inline: clamp(16px, 4vw, 56px); }
.topo { background: var(--papel); border-bottom: 1px solid var(--borda); }
.topo-conteudo, .marca, .cabecalho-cartao, .botao, .movimento {
  display: flex; align-items: center;
}
.topo-conteudo { min-height: 68px; justify-content: space-between; gap: 12px; }
.acoes-topo { display: flex; flex-wrap: wrap; gap: 8px; }
.marca { gap: 10px; font-size: clamp(15px, 2.3vw, 20px); font-weight: 650; }
.marca img { object-fit: contain; flex-shrink: 0; }
.marca strong { color: var(--color-carcara-laranja); }
.botao { justify-content: center; gap: 7px; border: 1px solid var(--borda); border-radius: 8px;
  min-height: 40px; padding: 7px 12px; font-size: 13px; font-weight: 650; cursor: pointer; }
.botao.discreto { color: var(--tinta); background: var(--papel); }
.botao.discreto:hover:not(:disabled) { border-color: var(--color-carcara-contorno); background: #f9fafb; }
.botao:disabled { opacity: .52; cursor: default; }
.primaria { color: var(--tinta); background: var(--color-carcara-laranja); border-color: var(--color-carcara-laranja); }
.primaria:hover { background: var(--color-carcara-laranja-bg); }
.botao:focus-visible, .cenario:focus-visible, input:focus-visible {
  outline: 2px solid var(--acento); outline-offset: 3px;
}
.abertura { display: grid; grid-template-columns: 1.12fr minmax(0, 1fr); align-items: center;
  gap: clamp(20px, 5vw, 66px); padding-block: clamp(30px, 6vw, 72px); }
.contexto { color: var(--acento); font-size: 12px; font-weight: 750; letter-spacing: .09em; text-transform: uppercase; }
h1 { font-size: clamp(34px, 4.4vw, 61px); margin-top: 8px; font-weight: 650; line-height: 1.09; text-wrap: balance; }
.subtitulo { margin-top: 8px; color: var(--suave); font-size: 15px; line-height: 1.55; }
.abertura .subtitulo { margin-top: 14px; max-width: 51ch; font-size: clamp(15px, 1.4vw, 17px); }
.abertura-acoes, .roteiro-acoes { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.abertura-acoes .botao { min-height: 46px; padding-inline: 15px; }
.abertura-captura { border: 1px solid var(--color-carcara-contorno); border-radius: 16px; overflow: hidden; }
.abertura-captura figcaption { width: 100%; background: var(--papel); color: var(--suave); padding: 9px 12px; font-size: 12px; }
.nota-bancada { margin-top: 10px; color: var(--suave); font-size: 12px; }
.simulacao, .piloto { scroll-margin-top: 24px; }
.simulacao-topo { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 15px; }
.simulacao-topo h2, .piloto h2 { font-size: clamp(25px, 3vw, 35px); font-weight: 650; line-height: 1.2; }
.indicador { display: flex; align-items: center; gap: 13px; border: 1px solid var(--color-carcara-laranja);
  border-radius: 12px; background: var(--color-carcara-laranja); padding: 10px 16px; flex-shrink: 0; }
.indicador strong { display: block; font-size: 25px; line-height: 1.1; }
.indicador span { font-size: 12px; }
.grade { display: grid; grid-template-columns: minmax(0, 2.05fr) minmax(270px, 1fr); gap: 18px; align-items: start; }
.cartao { border: 1px solid var(--color-carcara-contorno); border-radius: 16px; background: var(--papel);
  box-shadow: 0 2px 5px rgb(0 0 0 / 5%); overflow: hidden; }
.cabecalho-cartao { justify-content: space-between; gap: 9px; min-height: 54px; padding: 12px 17px; }
.cabecalho-cartao h2 { display: flex; align-items: center; gap: 9px; font-size: 15px; font-weight: 750; }
.cabecalho-cartao h2 svg { color: var(--color-carcara-laranja); flex-shrink: 0; }
.etiqueta { color: var(--suave); font-size: 11px; }
figure { background: #1c2229; display: grid; place-items: center; }
figure img { display: block; width: 100%; aspect-ratio: 2.55; object-fit: contain; }
.resultado { margin: 13px; border: 1px solid var(--borda); border-radius: 8px; padding: 12px; color: var(--suave); }
.resultado[data-tom='sucesso'] { background: #eaf2ea; color: #244d33; }
.resultado[data-tom='atencao'] { border-color: var(--color-carcara-contorno); color: var(--acento); }
.resultado-conteudo { display: flex; align-items: flex-start; gap: 10px; }
.resultado-conteudo > svg { flex-shrink: 0; }
.resultado strong { display: block; font-size: 14px; }
.resultado p { margin-top: 2px; font-size: 13px; }
.revisao { margin-top: 10px; }
.revisao label { display: block; font-size: 12px; font-weight: 700; margin-bottom: 4px; }
.revisao-acoes { display: flex; flex-wrap: wrap; gap: 6px; }
.revisao input { width: 112px; min-height: 40px; padding: 6px 10px; border: 1px solid var(--color-carcara-contorno); border-radius: 7px;
  color: var(--tinta); background: var(--papel); font-family: monospace; text-transform: uppercase; }
.erro { font-weight: 700; color: #922f22; }
.cenarios { display: grid; gap: 7px; padding: 0 12px 12px; }
.cenario { display: flex; width: 100%; align-items: center; gap: 10px; min-height: 62px; padding: 8px;
  border: 1px solid var(--borda); border-radius: 9px; background: transparent; cursor: pointer; text-align: left; }
.cenario:hover, .cenario.atual { background: #f9fafb; border-color: var(--color-carcara-contorno); }
.icone { display: grid; place-items: center; width: 36px; height: 36px; flex-shrink: 0;
  border-radius: 8px; background: var(--color-carcara-laranja); color: var(--tinta); }
.cenario-texto { display: grid; gap: 2px; flex: 1; }
.cenario-texto strong { font-size: 13px; }
.cenario-texto span { color: var(--suave); font-size: 12px; }
.seta { color: var(--acento); flex-shrink: 0; }
.roteiro { padding: 17px; }
.roteiro h2 { margin-top: 4px; font-size: 18px; line-height: 1.25; font-weight: 750; }
.roteiro div > p { margin-top: 8px; color: var(--suave); font-size: 14px; line-height: 1.55; }
.roteiro-acoes .botao { min-height: 42px; }
.historico { margin-top: 18px; }
.contagem { border-radius: 13px; background: var(--color-carcara-laranja); color: var(--tinta); min-width: 24px;
  padding: 2px 6px; text-align: center; font-size: 12px; }
.vazio { border-top: 1px solid var(--borda); color: var(--suave); padding: 20px 17px; font-size: 14px; }
.tabela-scroll { overflow-x: auto; }
table { width: 100%; min-width: 440px; border-collapse: collapse; text-align: left; font-size: 13px; }
th, td { border-top: 1px solid var(--borda); padding: 9px 17px; }
th { background: #f9fafb; font-weight: 700; }
.placa { font-family: monospace; font-weight: 700; letter-spacing: .06em; }
.movimento { gap: 4px; font-weight: 700; color: #244d33; }
.movimento[data-tipo='Saída'] { color: var(--acento); }
.piloto { margin-top: 35px; border-top: 1px solid var(--borda); padding-block: 23px 12px; }
.piloto-lista { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 17px; }
.piloto-lista li { border-left: 3px solid var(--color-carcara-laranja); padding-left: 12px; }
.piloto-lista strong { font-size: 15px; }
.piloto-lista p { margin-top: 4px; color: var(--suave); font-size: 14px; line-height: 1.5; }
.creditos { margin-block: 12px 20px; color: var(--suave); font-size: 11px; }
.creditos a { color: var(--acento); text-decoration: underline; }
@media (max-width: 760px) {
  .grade { grid-template-columns: 1fr; }
  .abertura, .piloto-lista { grid-template-columns: 1fr; }
  .simulacao-topo { align-items: start; flex-direction: column; }
  .roteiro { grid-row: 1; }
  .indicador { padding: 6px 10px; }
  .indicador > div { display: flex; align-items: center; gap: 7px; }
  .indicador strong { font-size: 19px; }
  .cenarios { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 410px) {
  .cenarios { grid-template-columns: 1fr; }
  .cabecalho-cartao, .topo-conteudo { flex-wrap: wrap; }
  .topo-conteudo { padding-block: 10px; }
}
</style>
