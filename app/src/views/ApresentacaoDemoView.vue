<script setup lang="ts">
import { ref } from 'vue'
import { CarFront, Cloud, Copy, Monitor } from 'lucide-vue-next'
import logo from '@/assets/img/carcara.png'

const cpf = import.meta.env.VITE_DEMO_CPF?.trim()
const senha = import.meta.env.VITE_DEMO_PASSWORD
const credenciais = cpf && senha ? [
  { rotulo: 'CPF', valor: cpf },
  { rotulo: 'Senha', valor: senha },
] : []

const mensagem = ref('')

async function copiar(rotulo: string, valor: string) {
  try {
    await navigator.clipboard.writeText(valor)
    mensagem.value = rotulo === 'CPF' ? 'CPF copiado.' : 'Senha copiada.'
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
              {{ credenciais.length ? 'Use a conta abaixo na tela de login.' : 'Use a conta de teste informada pela equipe.' }}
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
                  :aria-label="`Copiar ${item.rotulo === 'CPF' ? 'CPF' : 'senha'}`"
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
      </section>
    </main>
  </div>
</template>
