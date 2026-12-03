<script setup lang="ts">
import { ref } from 'vue'
import { CarFront, Cloud, Copy, Monitor } from 'lucide-vue-next'
import logo from '@/assets/img/carcara.png'
import { acessoDemo, modoApresentacao } from '@/demo/apresentacao'

const cpf = import.meta.env.VITE_DEMO_CPF?.trim()
const senha = import.meta.env.VITE_DEMO_PASSWORD
const credenciais = modoApresentacao ? [
  { rotulo: 'Usuário', valor: acessoDemo.usuario },
  { rotulo: 'Senha', valor: acessoDemo.senha },
] : cpf && senha ? [
  { rotulo: 'CPF', valor: cpf },
  { rotulo: 'Senha', valor: senha },
] : []

const mensagem = ref('')

async function copiar(rotulo: string, valor: string) {
  try {
    await navigator.clipboard.writeText(valor)
    mensagem.value = `${rotulo} ${rotulo === 'Senha' ? 'copiada' : 'copiado'}.`
  } catch {
    mensagem.value = 'Selecione o valor e copie manualmente.'
  }
}
</script>

<template>
  <div class="min-h-screen bg-white text-carcara-marrom">
    <header class="border-b border-[#FDEEE8]">
      <div class="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-2.5 sm:px-8">
        <RouterLink :to="{ name: 'home' }" class="flex items-center gap-2.5 font-serif text-xl font-semibold sm:text-2xl">
          <img :src="logo" alt="" width="38" height="38" class="h-9 w-9 object-contain" />
          <span>Carcará <span class="text-carcara-laranja">Sentinela</span></span>
        </RouterLink>
        <RouterLink :to="{ name: 'home' }" class="shrink-0 text-sm font-semibold underline-offset-4 hover:underline">
          Voltar ao início
        </RouterLink>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <section class="grid items-start gap-8 py-10 md:grid-cols-[minmax(0,1.45fr)_minmax(280px,1fr)] md:gap-12 md:py-14" aria-labelledby="titulo-apresentacao">
        <div class="md:pt-3">
          <h1 id="titulo-apresentacao" class="max-w-[18ch] font-serif text-4xl font-semibold leading-[1.1] sm:text-5xl">
            Monitoramento de acesso veicular para instituições
          </h1>
          <div class="my-5 h-1 w-12 rounded-full bg-carcara-laranja" aria-hidden="true"></div>
          <p class="max-w-[57ch] text-base leading-relaxed text-gray-700 sm:text-lg">
            O Carcará Sentinela registra entradas e saídas de veículos e reúne as informações no histórico da portaria.
            A equipe pode consultar quem passou e em que horário. A decisão de liberar a passagem fica com a instituição.
          </p>
        </div>

        <section class="overflow-hidden rounded-2xl border border-[#F79347] bg-white shadow-sm" aria-labelledby="titulo-acesso-demo">
          <div class="flex items-center gap-3 bg-carcara-laranja px-5 py-3.5 text-[#1E0D01] sm:px-6">
            <CarFront :size="21" aria-hidden="true" />
            <h2 id="titulo-acesso-demo" class="text-lg font-bold">Acesso à demonstração</h2>
          </div>
          <div class="p-5 sm:p-6">
            <p class="text-base leading-relaxed text-gray-700">
              Você vai entrar em um ambiente de demonstração com dados fictícios.
              {{ modoApresentacao
                ? 'Use a conta abaixo para explorar todos os perfis. Ao atualizar a página, os dados originais voltam.'
                : credenciais.length ? 'Use a conta abaixo na tela de login.' : 'Use a conta de teste informada pela equipe.' }}
            </p>
            <dl v-if="credenciais.length" class="mt-4 divide-y divide-gray-200 rounded-lg border border-gray-200">
              <div v-for="item in credenciais" :key="item.rotulo" class="flex items-center justify-between gap-2 px-3 py-2">
                <div class="min-w-0">
                  <dt class="text-sm font-semibold">{{ item.rotulo }}</dt>
                  <dd class="break-all font-mono text-base text-[#1E0D01]">{{ item.valor }}</dd>
                </div>
                <button
                  type="button"
                  class="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-[#8A3B09] hover:bg-[#FDEEE8]"
                  :aria-label="`Copiar ${item.rotulo === 'CPF' ? 'CPF' : item.rotulo.toLowerCase()}`"
                  @click="copiar(item.rotulo, item.valor)"
                >
                  <Copy :size="15" aria-hidden="true" />
                  Copiar
                </button>
              </div>
            </dl>
            <p v-if="mensagem" role="status" class="mt-2 text-sm text-gray-700">{{ mensagem }}</p>
            <RouterLink
              :to="{ name: 'userLogin' }"
              class="mt-5 flex min-h-11 items-center justify-center rounded-lg bg-carcara-laranja px-4 py-2.5 text-base font-bold text-[#1E0D01] hover:bg-carcara-laranja-bg"
            >
              Entrar na demo
            </RouterLink>
          </div>
        </section>
      </section>

      <section class="border-t border-gray-200 pt-8" aria-labelledby="titulo-modalidades">
        <h2 id="titulo-modalidades" class="font-serif text-3xl font-semibold">Implantação local ou em nuvem</h2>
        <p class="mt-2 max-w-[67ch] text-base leading-relaxed text-gray-700">
          A escolha depende de onde a instituição quer operar o sistema e se as câmeras já fazem a leitura automática de placas (LPR).
        </p>

        <div class="mt-5 grid gap-4 md:grid-cols-2">
          <article class="rounded-2xl border border-[#F79347] bg-white p-5 sm:p-6">
            <h3 class="flex items-center gap-2 text-lg font-bold text-[#1E0D01]">
              <Monitor :size="21" class="text-carcara-laranja" aria-hidden="true" />
              Versão local
            </h3>
            <p class="mt-2 text-base leading-relaxed text-gray-700">
              Pensada para instituições com uma estrutura mais simples. A aplicação e o banco de dados rodam na própria instituição.
            </p>
            <dl class="mt-4 space-y-3 border-t border-gray-200 pt-4 text-base">
              <div>
                <dt class="font-semibold">Sem câmeras LPR</dt>
                <dd class="leading-relaxed text-gray-700">O motor de reconhecimento de placas também roda localmente.</dd>
              </div>
              <div>
                <dt class="font-semibold">Com câmeras LPR</dt>
                <dd class="leading-relaxed text-gray-700">O sistema recebe as leituras das câmeras existentes. A aplicação e os registros ficam na instituição.</dd>
              </div>
            </dl>
            <RouterLink
              :to="{ name: 'apresentacaoDemo', hash: '#requisitos-locais' }"
              class="mt-4 inline-block font-semibold text-[#8A3B09] underline underline-offset-4"
            >
              Ver requisitos da instalação local
            </RouterLink>
          </article>

          <article class="rounded-2xl border border-[#F79347] bg-white p-5 sm:p-6">
            <h3 class="flex items-center gap-2 text-lg font-bold text-[#1E0D01]">
              <Cloud :size="21" class="text-carcara-laranja" aria-hidden="true" />
              Serviço em nuvem
            </h3>
            <p class="mt-2 text-base leading-relaxed text-gray-700">
              A aplicação e o banco de dados ficam na nuvem. A licença mensal ou anual cobre a hospedagem e a operação do serviço.
            </p>
            <dl class="mt-4 space-y-3 border-t border-gray-200 pt-4 text-base">
              <div>
                <dt class="font-semibold">Sem câmeras LPR</dt>
                <dd class="leading-relaxed text-gray-700">O motor de reconhecimento de placas também roda na nuvem e faz parte do serviço.</dd>
              </div>
              <div>
                <dt class="font-semibold">Com câmeras LPR</dt>
                <dd class="leading-relaxed text-gray-700">As próprias câmeras fazem a leitura. A licença tem valor menor, pois o serviço dispensa o motor na nuvem.</dd>
              </div>
            </dl>
          </article>
        </div>

        <section id="requisitos-locais" class="mt-8 rounded-2xl border border-gray-200 border-t-4 border-t-carcara-laranja bg-white p-5 sm:p-6" aria-labelledby="titulo-requisitos-locais">
          <h3 id="titulo-requisitos-locais" class="font-serif text-2xl font-semibold">Requisitos da versão local</h3>
          <p class="mt-2 max-w-[76ch] leading-relaxed text-gray-700">
            Para uma portaria com uma câmera IP sem LPR, considere um servidor Linux x86-64 com Docker Compose,
            aplicação, MongoDB e motor de reconhecimento no mesmo host. Use um processador com AVX compatível
            com o MongoDB 8.0. Os perfis abaixo são estimativas para o piloto.
          </p>

          <dl class="mt-4 grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl border border-gray-200 p-4">
              <dt class="font-bold">Mínimo sugerido</dt>
              <dd class="mt-1 leading-relaxed text-gray-700">4 núcleos de CPU, 8 GB de RAM e SSD de 60 GB.</dd>
            </div>
            <div class="rounded-xl border border-[#F79347] p-4">
              <dt class="font-bold">Recomendado</dt>
              <dd class="mt-1 leading-relaxed text-gray-700">8 núcleos de CPU, 16 GB de RAM e SSD de 120 GB.</dd>
            </div>
          </dl>
          <p class="mt-4 text-sm leading-relaxed text-gray-700">
            O motor contínuo usa dois modelos ONNX para localizar veículos e placas, e Tesseract para ler os caracteres.
            O ensaio em CPU usou um Ryzen 7 5700X e cinco clipes sintéticos de um segundo. Com um quadro analisado a cada cinco,
            o perfil testado com três leituras por janela acertou 3 das 5 placas e teve p95 de processamento de 1,87 s por clipe.
            O piloto de uma câmera pode começar sem GPU dedicada. Dimensione o SSD de acordo com a retenção dos registros e dos backups.
          </p>

          <h4 class="mt-6 border-t border-gray-200 pt-5 text-lg font-bold">Instalação e ajuste das câmeras</h4>
          <ul class="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <li>
              <strong class="block">Posição e enquadramento</strong>
              <p class="leading-relaxed text-gray-700">
                Fixe a câmera em um suporte firme voltado para a faixa de passagem. Mantenha a placa inteira visível
                e em foco no ponto de leitura, longe de postes, folhas e do braço da cancela. Use ângulo total inferior
                a 30° em relação ao sentido de deslocamento e cerca de 100 a 150 pixels de largura da placa no vídeo
                como referências para o ajuste inicial.
              </p>
            </li>
            <li>
              <strong class="block">Luz e nitidez</strong>
              <p class="leading-relaxed text-gray-700">
                Ilumine a zona de leitura de forma uniforme. À noite, use luz contínua ou infravermelho compatível
                com a câmera. Ajuste a exposição e o tempo do obturador para que faróis, contraluz e reflexos
                não escondam os caracteres. Pause um vídeo de um carro em movimento e confira se a placa fica
                legível de dia, ao entardecer e à noite.
              </p>
            </li>
            <li>
              <strong class="block">Rede e fluxo de vídeo</strong>
              <p class="leading-relaxed text-gray-700">
                Prefira uma conexão cabeada entre a câmera e a rede local. O fluxo de bancada foi RTSP sobre TCP,
                com vídeo H.264 a 1280 × 576 e 15 quadros por segundo. Use esse ponto de partida para ajustar
                resolução e taxa de quadros mantendo os caracteres legíveis no ponto de leitura.
              </p>
            </li>
            <li>
              <strong class="block">Calibração do motor</strong>
              <p class="leading-relaxed text-gray-700">
                Delimite a região de interesse (ROI) ao redor da faixa, mantendo espaço antes e depois da linha virtual.
                Confira se o veículo cruza a linha no vídeo e configure o sentido de entrada. Comece analisando um
                quadro a cada cinco. Teste passagens reais nos horários de maior movimento e confira acertos, perdas,
                latência e uso de CPU e RAM antes de ajustar a amostragem ou adicionar câmeras.
              </p>
            </li>
          </ul>
          <a
            href="https://www.axis.com/dam/public/permalink/142937/license-plate-capture-pt-BR_142937.pdf"
            class="mt-4 inline-block text-sm font-semibold text-[#8A3B09] underline underline-offset-4"
          >
            Referência de instalação da Axis
          </a>
        </section>
      </section>
    </main>
  </div>
</template>
