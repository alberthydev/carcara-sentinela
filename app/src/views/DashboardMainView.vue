<template>
  <div class="min-h-screen font-sans text-[#1E0D01]" :class="tipoUsuario === 'seguranca' ? 'bg-white' : 'bg-carcara-white'">
    <header
      class="w-full min-h-[72px] bg-[#FAFBFC] border-b border-[#FDEEE8] flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-[52px] py-3 relative z-20"
    >
      <div class="flex items-center gap-4">
        <img src="@/assets/img/carcara.png" alt="Logo" class="w-[38px] h-[50px] object-contain" />
        <h1 class="hidden sm:block font-serif text-[22px] lg:text-[29px] text-[#1E0D01]">
          Carcará <span class="text-[#F79347]">Sentinela</span>
        </h1>
      </div>

      <div
        class="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center justify-center w-[min(42vw,423px)] h-[40px] bg-[#FDEEE8] border border-[#F79347] rounded-full"
      >
        <span class="text-[#1E0D01] text-base font-medium">{{ textoPainel }}</span>
      </div>

      <div class="flex items-center gap-3 relative">
        <button
          class="w-[41px] h-[39px] rounded-lg border-[1.3px] border-[#F79347] flex items-center justify-center bg-[#FAFBFC] hover:bg-[#FDEEE8] transition-colors cursor-pointer text-[#F79347]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
        </button>

        <button
          v-if="tipoUsuario !== 'seguranca'"
          @click="abrirConfiguracaoHeader"
          class="w-[41px] h-[39px] rounded-lg border-[1.3px] border-[#F79347] flex items-center justify-center bg-[#FAFBFC] hover:bg-[#FDEEE8] transition-colors cursor-pointer text-[#F79347]"
          title="Configurações"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="3"></circle>
            <path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
            ></path>
          </svg>
        </button>

        <button
          @click="isDropdownAberto = !isDropdownAberto"
          class="w-[41px] h-[39px] rounded-lg border-[1.3px] border-[#FD7917] flex items-center justify-center bg-[#FDEEE8] text-[#FD7917] font-bold cursor-pointer transition-transform active:scale-95"
          title="Menu do Usuário"
        >
          {{ inicialUsuario }}
        </button>

        <div
          v-if="isDropdownAberto"
          class="absolute right-0 top-[48px] w-[240px] bg-[#D17836] text-white rounded-2xl p-4 shadow-xl flex flex-col text-left z-30 animate-scaleUp"
        >
          <div class="text-xs opacity-75 font-medium px-2 mb-2 pb-2 border-b border-white/20">
            {{ textoMenuSessao }}
          </div>

          <template v-if="tipoUsuario === 'admin'">
            <button
              @click="acaoAdmin('usuarios')"
              class="w-full text-left py-2 px-2 hover:bg-white/10 rounded-lg text-sm transition-colors cursor-pointer"
            >
              Usuarios
            </button>
            <button
              @click="acaoAdmin('escala')"
              class="w-full text-left py-2 px-2 hover:bg-white/10 rounded-lg text-sm transition-colors cursor-pointer"
            >
              Escala de Funcionários
            </button>
            <button
              @click="acaoAdmin('relatorios')"
              class="w-full text-left py-2 px-2 hover:bg-white/10 rounded-lg text-sm transition-colors cursor-pointer border-b border-white/20 pb-3 mb-2"
            >
              Relatórios
            </button>
          </template>

          <div v-if="isDevMode" class="relative group mb-2">
            <button
              class="w-full text-left py-2 px-2 hover:bg-white/10 rounded-lg text-xs transition-colors cursor-pointer text-orange-200 font-bold flex justify-between items-center"
            >
              <span>Alternar Papel (Dev)</span>
              <svg class="w-4 h-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>

            <div
              class="absolute top-0 right-[100%] mr-2 w-36 bg-[#D17836] rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-white/10 py-2 z-50"
            >
              <button
                @click="definirPapelTeste('admin')"
                class="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/20 transition-colors"
              >
                Administrador
              </button>
              <button
                @click="definirPapelTeste('seguranca')"
                class="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/20 transition-colors"
              >
                Segurança
              </button>
              <button
                @click="definirPapelTeste('servidor')"
                class="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/20 transition-colors"
              >
                Servidor
              </button>
              <button
                @click="definirPapelTeste('aluno')"
                class="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/20 transition-colors"
              >
                Aluno
              </button>
              <button
                @click="definirPapelTeste('visitante')"
                class="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/20 transition-colors"
              >
                Visitante
              </button>
            </div>
          </div>

          <div v-if="isDevMode" class="border-t border-white/20 pt-2 mb-2">
            <div class="px-2 mb-2 text-xs font-bold text-orange-200">
              Camada da instituição: {{ camadaInstituicao }}
            </div>
            <div class="flex gap-2">
              <button
                v-for="camada in [1, 2]"
                :key="camada"
                @click="alterarCamada(camada)"
                :disabled="camadaInstituicao === camada || alterandoCamada"
                class="flex-1 rounded-lg px-2 py-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                :class="camadaInstituicao === camada ? 'bg-white/25' : 'bg-white/10 hover:bg-white/20'"
              >
                Layer {{ camada }}
              </button>
            </div>
          </div>

          <button
            @click="handleLogout"
            class="w-full text-left py-2 px-2 hover:bg-red-600 rounded-lg text-sm transition-colors cursor-pointer font-semibold flex items-center justify-between"
          >
            <span>Sair</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div v-if="modoApresentacao" class="border-b border-orange-200 bg-white">
      <div class="mx-auto flex w-[calc(100%-2rem)] max-w-[1600px] flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <p class="font-bold">Demonstração interativa</p>
          <p class="text-sm text-gray-600">Dados fictícios. Atualize a página para voltar aos dados originais.</p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="flex flex-wrap items-center gap-2 text-sm font-semibold">
            Ver como
            <select v-model="tipoUsuario" class="rounded-lg border border-orange-300 bg-white px-3 py-2">
              <option v-for="perfil in perfisDemo" :key="perfil.id" :value="perfil.id">{{ perfil.nome }}</option>
            </select>
          </label>
          <label v-if="tipoUsuario === 'seguranca'" class="flex flex-wrap items-center gap-2 text-sm font-semibold">
            Modo de leitura
            <select
              class="rounded-lg border border-orange-300 bg-white px-3 py-2"
              :value="camadaInstituicao ?? 1"
              :disabled="alterandoCamada"
              @change="alterarCamada(Number(($event.target as HTMLSelectElement).value))"
            >
              <option :value="1">Câmera LPR</option>
              <option :value="2">Motor de reconhecimento</option>
            </select>
          </label>
        </div>
      </div>
    </div>

    <main
      class="w-[calc(100%-2rem)] max-w-[1600px] mx-auto py-6 lg:py-10 flex flex-col lg:flex-row gap-6 justify-between items-stretch animate-fadeIn"
    >
      <component
        :is="componenteFilho"
        :key="modoApresentacao ? `${tipoUsuario}-${versaoPainelDemo}` : undefined"
        ref="componentePortariaRef"
        :usuario-id="usuarioLogado?.id"
        :total-vagas="totalVagasGlobal"
        :vagas-ocupadas="vagasOcupadas"
        :camada="camadaInstituicao ?? 1"
        :vision-result="resultadoVisao"
        @abrir-cadastro="abrirCadastroNormal"
        @abrir-cadastro-rapido="abrirCadastroRapido"
        @abrir-edicao="abrirEdicao"
        @acesso-registrado="registrarAcesso"
        @limpar-resultado="resultadoVisao = null"
      />

      <aside
        :class="[
          'w-full lg:w-[26%] shrink-0 flex flex-col gap-6',
          tipoUsuario === 'seguranca' ? 'lg:mt-[88px]' : tipoUsuario === 'admin' ? 'mt-0' : 'mt-[46px]',
        ]"
      >
        <div
          v-if="tipoUsuario === 'admin' || tipoUsuario === 'seguranca'"
          class="bg-white rounded-[24px] p-6 shadow-sm border border-[#FDEEE8] flex flex-col text-left"
        >
          <h3 class="font-bold text-[#1E0D01] mb-5 text-[16px]">Segurança em Turno</h3>

          <div v-if="segurancaAtivo" class="flex items-center gap-4 mb-6">
            <div
              class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-lg"
            >
              {{ segurancaAtivo.nome.charAt(0) }}
            </div>
            <div class="flex flex-col">
              <h4 class="font-bold text-[#1E0D01] leading-tight text-[15px]">
                {{ segurancaAtivo.nome }}
              </h4>
              <span class="text-[12px] text-green-600 font-medium mt-0.5">Segurança Ativo</span>
            </div>
          </div>
          <div v-else class="text-sm text-gray-400 italic mb-6">
            Nenhum segurança escalado no momento.
          </div>

          <div v-if="segurancaAtivo" class="flex flex-col gap-3 text-[13px]">
            <div class="flex justify-between items-center border-b border-gray-50 pb-2">
              <span class="text-[#AAB1BD] font-medium">Turno</span>
              <span class="font-bold text-[#1E0D01]">{{ segurancaAtivo.turno }}</span>
            </div>
            <div class="flex justify-between items-center border-b border-gray-50 pb-2">
              <span class="text-[#AAB1BD] font-medium">Horário</span>
              <span class="font-bold text-[#1E0D01]"
                >{{ segurancaAtivo.horaInicio }} as {{ segurancaAtivo.horaFim }}</span
              >
            </div>
          </div>
        </div>

        <div
          v-if="
            tipoUsuario === 'aluno' || tipoUsuario === 'servidor' || tipoUsuario === 'visitante'
          "
          class="w-full aspect-[360/252] bg-white border border-[#FDEEE8] shadow-sm rounded-[24px] p-6 flex flex-col justify-center text-left"
        >
          <h3 class="text-[16px] font-semibold text-[#1E0D01] mb-4">
            {{ tipoUsuario === 'visitante' ? 'Acesso Automático' : 'Avisos do Campus' }}
          </h3>
          <p class="text-[13px] font-medium text-[#1E0D01] leading-relaxed">
            <template v-if="tipoUsuario === 'visitante'">
              No dia da sua visita, dirija-se à cancela. Nossa câmera fará a leitura da placa
              cadastrada e a liberação será automática.
            </template>
            <template v-else
              >Ex: Estacionamento do bloco B fechado para manutenção amanhã.</template
            >
          </p>
        </div>

        <div
          v-if="tipoUsuario === 'admin'"
          class="painel-vagas w-full p-6 flex flex-col gap-4 text-left"
        >
          <h3 class="text-[16px] font-bold text-white">Quantitativo de Vagas</h3>
          <div class="flex items-center gap-6 mt-2">
            <div class="relative w-[110px] h-[110px] shrink-0 flex items-center justify-center">
              <svg width="110" height="110" viewBox="0 0 120 120" class="transform -rotate-90">
                <circle cx="60" cy="60" r="45" fill="none" stroke="#FDEEE8" stroke-width="20" />
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="none"
                  stroke="#613613"
                  stroke-width="20"
                  :stroke-dasharray="282.7"
                  :stroke-dashoffset="dashOffsetVagas"
                  class="transition-all duration-500 ease-out"
                />
              </svg>
              <span class="absolute text-white font-bold text-lg">{{ percentualOcupacao }}%</span>
            </div>
            <div class="flex flex-col gap-4">
              <div class="flex items-start gap-3">
                <div class="w-3.5 h-3.5 rounded bg-[#613613] shrink-0 mt-1"></div>
                <div class="flex flex-col">
                  <span class="text-[11px] font-semibold text-white/80 leading-tight">Total</span>
                  <span class="text-[20px] font-bold text-white leading-tight">{{
                    totalVagasGlobal
                  }}</span>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <div class="w-3.5 h-3.5 rounded bg-[#FDEEE8] shrink-0 mt-1"></div>
                <div class="flex flex-col">
                  <span class="text-[11px] font-semibold text-white/80 leading-tight"
                    >Ocupadas</span
                  >
                  <span class="text-[20px] font-bold text-white leading-tight">{{
                    vagasOcupadas
                  }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="tipoUsuario === 'seguranca'"
          class="painel-vagas w-full p-6 text-left"
        >
          <h3 class="mb-3 text-base font-bold text-[#1E0D01]">Vagas do estacionamento</h3>
          <p class="mb-2 text-xl font-bold text-[#1E0D01]">
            {{ vagasOcupadas }} <span class="text-sm font-medium">de {{ totalVagasGlobal }} ocupadas</span>
          </p>
          <progress class="block h-2 w-full appearance-none overflow-hidden rounded-full bg-white accent-[#1E0D01] [&::-webkit-progress-bar]:bg-white [&::-webkit-progress-value]:bg-[#1E0D01]"
            :value="vagasOcupadas" :max="totalVagasGlobal || 1"
            aria-label="Ocupação do estacionamento" />
          <p class="mt-3 text-sm font-medium text-[#1E0D01]">{{ Math.max(0, totalVagasGlobal - vagasOcupadas) }} disponíveis</p>
        </div>
        <div
          v-else
          class="w-full bg-white border border-[#FDEEE8] shadow-sm rounded-[24px] p-6 flex flex-col gap-4 text-left"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-[16px] font-bold text-[#1E0D01]">Status do Estacionamento</h3>
          </div>

          <div class="flex flex-col gap-1.5 mt-1">
            <div class="flex items-center gap-3">
              <div
                :class="['w-3 h-3 rounded-full animate-pulse', statusEstacionamento.corBg]"
              ></div>
              <span :class="['font-bold text-[18px]', statusEstacionamento.corText]">{{
                statusEstacionamento.texto
              }}</span>
            </div>
            <p class="text-[13px] text-[#AAB1BD] leading-relaxed mt-1">
              {{ statusEstacionamento.descricao }}
            </p>
          </div>
        </div>

        <template v-if="tipoUsuario === 'seguranca'">
          <div
            class="w-full bg-white border border-[#FDEEE8] rounded-[24px] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.02)] flex flex-col text-left"
          >
            <h3 class="text-[16px] font-bold text-[#1E0D01] mb-4">Acessos Hoje</h3>
            <div class="grid grid-cols-2 gap-4">
              <div
                class="bg-white border border-carcara-contorno rounded-2xl py-4 flex flex-col items-center justify-center gap-1"
              >
                <span class="text-[24px] font-bold text-carcara-marrom">{{ acessosAuto }}</span>
                <span class="text-[12px] font-semibold text-carcara-marrom">Automáticos</span>
              </div>
              <div
                class="bg-white border border-carcara-contorno rounded-2xl py-4 flex flex-col items-center justify-center gap-1"
              >
                <span class="text-[24px] font-bold text-carcara-marrom">{{ acessosManual }}</span>
                <span class="text-[12px] font-semibold text-carcara-marrom">Manuais</span>
              </div>
            </div>
          </div>

        </template>
      </aside>
    </main>

    <div v-if="isDevMode" class="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)]">
      <button
        class="rounded-full bg-[#D17836] px-4 py-3 text-sm font-bold text-white shadow-xl"
        @click="painelDevAberto = !painelDevAberto"
      >
        Ferramentas Dev
      </button>
      <div
        v-if="painelDevAberto"
        class="absolute bottom-14 right-0 w-[min(20rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-left shadow-2xl border border-[#FDEEE8]"
      >
        <h3 class="font-bold text-[#1E0D01]">Demonstração de câmera</h3>
        <p class="mt-1 text-[11px] text-gray-400">
          Build {{ appVersion }}
        </p>
        <p class="mt-1 text-xs text-gray-500">
          {{ camadaInstituicao === 2
            ? 'Layer 2 usa o resultado do worker, sem abrir o stream LPR.'
            : 'Layer 1 recebe leituras LPR.' }}
        </p>
        <RouterLink
          :to="{ name: 'demoPortaria' }"
          class="mt-3 block rounded-lg border border-[#E3C0A5] bg-[#FFF7EF] px-3 py-2 text-center text-xs font-bold text-[#7F3712] hover:bg-[#FDEEE0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A84017]"
        >
          Abrir demo da portaria
        </RouterLink>
        <div v-if="camadaInstituicao === 1 && lprSimulationEnabled" class="mt-4 border-t border-[#FDEEE8] pt-4">
          <label class="block text-xs font-bold text-[#1E0D01]">Robô de placas - Layer 1</label>
          <button
            type="button"
            class="mt-2 w-full rounded-lg px-3 py-2 text-xs font-bold text-white transition-colors"
            :class="roboLayer1Ativo ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'"
            @click="alternarRoboLayer1"
          >
            {{ roboLayer1Ativo ? 'Pausar robô' : 'Iniciar robô' }}
          </button>
          <p class="mt-1 text-[11px] text-gray-500">
            {{ roboLayer1Ativo ? 'Gerando leituras a cada 10 segundos.' : 'Robô pausado.' }}
          </p>
        </div>
        <template v-if="camadaInstituicao === 2">
          <div class="mt-4 border-t border-[#FDEEE8] pt-4">
            <div class="flex items-center justify-between">
              <label class="text-xs font-bold text-[#1E0D01]">Câmera RTSP ao vivo</label>
              <span
                class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                :class="rtspEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
              >
                {{ rtspEnabled ? 'Disponível' : 'Desativada' }}
              </span>
            </div>
            <input
              v-model.trim="rtspCameraId"
              class="mt-2 w-full rounded-lg border border-gray-200 px-2 py-1.5 text-xs disabled:bg-gray-100"
              :disabled="!rtspEnabled || processandoVisao"
              type="text"
              placeholder="portao-principal"
              aria-label="Identificador da câmera RTSP"
            />
            <button
              type="button"
              class="mt-2 w-full rounded-lg bg-[#FD7917] px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!rtspEnabled || !rtspCameraId || processandoVisao"
              @click="conectarRtsp"
            >
              {{ rtspEnabled ? 'Consultar câmera RTSP' : 'Recurso desativado' }}
            </button>
            <p class="mt-1 text-[11px] text-gray-500">
              Ative com <code>VITE_RTSP_ENABLED=true</code> somente em um ambiente autorizado.
            </p>
          </div>
          <label class="mt-4 block text-xs font-bold">Demonstração</label>
          <input
            class="mt-1 w-full text-xs"
            :disabled="processandoVisao"
            type="file"
            accept="video/*,.json,application/json"
            @change="processarDemonstracao"
          />
        </template>
        <p v-if="processandoVisao" class="mt-3 text-xs text-[#FD7917]" role="status" aria-live="polite">
          Processando resultado...
        </p>
        <p v-if="mensagemDev" class="mt-3 text-xs text-[#FD7917]" role="status" aria-live="polite">{{ mensagemDev }}</p>
        <button
          v-if="camadaInstituicao === 2 && resultadoVisao"
          type="button"
          class="mt-3 w-full rounded-lg border border-[#F79347] px-3 py-2 text-xs font-bold text-[#FD7917] hover:bg-[#FDEEE8]"
          @click="resultadoVisao = null"
        >
          Limpar resultado atual
        </button>
        <div v-if="camadaInstituicao === 2 && historicoVisao.length" class="mt-4 border-t border-[#FDEEE8] pt-3">
          <h4 class="text-xs font-bold text-[#1E0D01]">Histórico desta sessão</h4>
          <ul class="mt-2 max-h-24 space-y-1 overflow-y-auto text-[11px] text-gray-500">
            <li v-for="item in historicoVisao" :key="item.id">
              {{ item.nome }} — {{ item.status }} — {{ item.hora }}
            </li>
          </ul>
        </div>
      </div>
    </div>

    <ModalCadastrarVeiculo
      :is-open="isModalVeiculoAberto"
      :tipo-usuario-visualizando="tipoUsuario"
      :dados-iniciais="dadosCamera"
      :modo-cadastro="dadosCamera?.modoCadastro === true"
      @close="fecharModalVeiculo"
      @save="receberNovoVeiculo"
    />
    <ModalPerfilUsuario
      :is-open="isModalPerfilAberto"
      :usuario-logado="usuarioLogado"
      @close="isModalPerfilAberto = false"
      @atualizar="atualizarDadosLocais"
    />
    <ModalConfigCampus
      :is-open="isModalConfigCampusAberto"
      :vagas-atuais="totalVagasGlobal"
      @close="isModalConfigCampusAberto = false"
      @save="salvarConfigCampus"
    />
    <ModalEscala :is-open="isModalEscalaAberto" @close="lidarFechamentoEscala" />
    <ModalUsuarios :is-open="isModalUsuariosAberto" @close="isModalUsuariosAberto = false" />
    <ModalRelatorios :is-open="isModalRelatoriosAberto" @close="isModalRelatoriosAberto = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { fetchApi } from '../utils/api'
import { fetchVision, lprSimulationEnabled } from '@/utils/vision'
import { clearAuth, getAuthUser, updateAuthUser } from '@/utils/authStorage'
import { notify } from '@/utils/feedback'
import { modoApresentacao, perfisDemo } from '@/demo/apresentacao'

import DashVisitante from '../components/DashVisitante.vue'
import DashAlunoServidor from '../components/DashAlunoServidor.vue'
import DashAdmin from '../components/DashAdmin.vue'
import DashSeguranca from '../components/DashSeguranca.vue'

import ModalCadastrarVeiculo from '../components/ModalCadastrarVeiculo.vue'
import ModalPerfilUsuario from '../components/ModalPerfilUsuario.vue'
import ModalConfigCampus from '../components/ModalConfigCampus.vue'
import ModalEscala from '../components/ModalEscala.vue'
import ModalUsuarios from '../components/ModalUsuarios.vue'
import ModalRelatorios from '../components/ModalRelatorios.vue'

const usuarioLogado = ref<any>(null)
const tipoUsuario = ref<string>('visitante')
const versaoPainelDemo = ref(0)

const isDevMode = computed(() => !modoApresentacao && usuarioLogado.value?.tipo === 'dev')
const camadaInstituicao = ref<number | null>(null)
const alterandoCamada = ref(false)
const painelDevAberto = ref(false)
const resultadoVisao = ref<any>(null)
const mensagemDev = ref('')
const processandoVisao = ref(false)
interface HistoricoVisao {
  id: string
  nome: string
  status: string
  hora: string
}
const historicoVisao = ref<HistoricoVisao[]>([])
const rtspEnabled = import.meta.env.VITE_RTSP_ENABLED === 'true'
const rtspCameraId = ref('')
const appVersion = import.meta.env.VITE_APP_VERSION || 'desenvolvimento'

const isModalVeiculoAberto = ref(false)
const isModalPerfilAberto = ref(false)
const isModalConfigCampusAberto = ref(false)
const isModalEscalaAberto = ref(false)
const isModalUsuariosAberto = ref(false)
const isModalRelatoriosAberto = ref(false)
const isDropdownAberto = ref(false)

const dadosCamera = ref<{
  _id?: string
  placaOriginal?: string
  placa: string
  marca: string
  modelo: string
  cor: string
  modoCadastro?: boolean
  dataVisita?: string
  horaVisita?: string
} | null>(null)

const totalVagasGlobal = ref(200)
const vagasOcupadas = ref(0)
const acessosAuto = ref(0)
const acessosManual = ref(0)
const segurancaAtivo = ref<any>(null)

const mapasDeComponente: Record<string, any> = {
  visitante: DashVisitante,
  aluno: DashAlunoServidor,
  servidor: DashAlunoServidor,
  admin: DashAdmin,
  seguranca: DashSeguranca,
}

const buscarConfiguracao = async () => {
  try {
    const res = await fetchApi('/api/users/configuracao')
    const data = await res.json()
    if (data && data.totalVagas) totalVagasGlobal.value = data.totalVagas
    if (data && (data.camada === 1 || data.camada === 2)) camadaInstituicao.value = data.camada
  } catch (e) {
    notify('Não foi possível carregar a configuração de vagas.', 'error')
  }
}

const buscarVagasOcupadas = async () => {
  try {
    const res = await fetchApi('/api/users/admin/vagas-ocupadas', { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      vagasOcupadas.value = data.ocupadas
      acessosAuto.value = data.acessosAuto
      acessosManual.value = data.acessosManual
    }
  } catch (e) {
    notify('Não foi possível atualizar a ocupação das vagas.', 'error')
  }
}

let atualizacaoOcupacao = Promise.resolve()

const componentePortariaRef = ref<any>(null)
const roboLayer1Ativo = computed(() => {
  const estado = componentePortariaRef.value?.simuladorAtivo
  return estado === true || estado?.value === true
})

const alternarRoboLayer1 = () => {
  if (camadaInstituicao.value !== 1) return
  componentePortariaRef.value?.alternarSimuladorRobo?.()
}

const registrarAcesso = (tipoAcao?: string) => {
  atualizacaoOcupacao = atualizacaoOcupacao
    .catch(() => undefined)
    .then(() => buscarVagasOcupadas())

  if (tipoAcao && tipoAcao.endsWith('_reset') && componentePortariaRef.value) {
    componentePortariaRef.value.resetarLeitura?.()
    componentePortariaRef.value.fetchHistoricoSeguranca?.()
  }
}

const buscarSegurancaAtivo = async () => {
  try {
    const res = await fetchApi('/api/users/escala/ativa')
    if (res.ok) segurancaAtivo.value = await res.json()
  } catch (e) {
    notify('Não foi possível carregar o responsável pela segurança.', 'error')
  }
}

const lidarFechamentoEscala = (houveAlteracao: boolean) => {
  isModalEscalaAberto.value = false

  if (houveAlteracao) {
    buscarSegurancaAtivo()
  }
}

const buscarPerfilDemo = async () => {
  const resposta = await fetchApi('/api/users/demo/perfil')
  if (resposta.ok) {
    const { usuario } = await resposta.json()
    usuarioLogado.value = usuario
  }
}

onMounted(() => {
  if (!modoApresentacao) {
    try {
      const salvo = sessionStorage.getItem('visao-historico')
      if (salvo) historicoVisao.value = JSON.parse(salvo) as HistoricoVisao[]
    } catch {
      sessionStorage.removeItem('visao-historico')
    }
  }
  const userStorage = getAuthUser()

  if (userStorage) {
    usuarioLogado.value = userStorage

    if (isDevMode.value || modoApresentacao) {
      tipoUsuario.value = 'admin'
    } else {
      tipoUsuario.value = usuarioLogado.value.tipo
    }
  }

  buscarConfiguracao()
  buscarSegurancaAtivo()
  buscarVagasOcupadas()
  if (modoApresentacao) buscarPerfilDemo()
})

const salvarConfigCampus = async (novasVagas: number) => {
  try {
    const resposta = await fetchApi('/api/users/configuracao', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totalVagas: novasVagas }),
    })
    if (!resposta.ok) {
      const dados = await resposta.json()
      notify(dados.erro || 'Não foi possível salvar a configuração.', 'error')
      return
    }
    totalVagasGlobal.value = novasVagas
    isModalConfigCampusAberto.value = false
  } catch (e) {
    notify('Falha de comunicação com a API.', 'error')
  }
}

const alterarCamada = async (camada: number) => {
  if ((!isDevMode.value && !modoApresentacao) || camada === camadaInstituicao.value || alterandoCamada.value) return
  alterandoCamada.value = true
  try {
    const res = await fetchApi('/api/users/configuracao/camada', {
      method: 'PUT',
      body: JSON.stringify({ camada }),
    })
    const data = await res.json()
    if (!res.ok) {
      notify(data.erro || 'Não foi possível alterar a camada.', 'error')
      return
    }
    camadaInstituicao.value = data.camada
    resultadoVisao.value = null
    tipoUsuario.value = 'seguranca'
  } catch (error) {
    notify('Falha de comunicação com a API.', 'error')
  } finally {
    alterandoCamada.value = false
  }
}

const enviarResultadoVisao = async (resultado: any) => {
  processandoVisao.value = true
  resultadoVisao.value = null
  try {
    // A prévia da placa e os quadros são usados somente na interface.
    const payload = {
      versao_evidencia: resultado.versao_evidencia,
      liberacao_automatica: resultado.liberacao_automatica,
      placa_recomendada: resultado.placa_recomendada,
      confianca_recomendada: resultado.confianca_recomendada,
    }
    const respostaApi = await fetchApi('/api/users/visao/evento', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    const retorno = await respostaApi.json()
    if (respostaApi.ok) resultadoVisao.value = { ...resultado, ...retorno }
    historicoVisao.value = [
      {
        id: `${Date.now()}-${historicoVisao.value.length}`,
        nome: resultado.video || 'result.json',
        status: retorno.status || 'processado',
        hora: new Date().toLocaleTimeString('pt-BR'),
      },
      ...historicoVisao.value,
    ].slice(0, 20)
    sessionStorage.setItem('visao-historico', JSON.stringify(historicoVisao.value))
    mensagemDev.value = respostaApi.ok
      ? (retorno.status === 'revisao' ? 'Leitura pronta para revisão.' : 'Resultado recebido.')
      : retorno.erro || 'A API rejeitou o resultado do worker.'
    notify(mensagemDev.value, respostaApi.ok ? 'success' : 'error')
  } finally {
    processandoVisao.value = false
  }
}

const processarDemonstracao = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const arquivo = input.files?.[0]
  if (!arquivo) return
  mensagemDev.value = arquivo.name.toLowerCase().endsWith('.json')
    ? 'Carregando resultado...'
    : 'Processando vídeo...'
  try {
    if (arquivo.name.toLowerCase().endsWith('.json')) {
      const resultado = JSON.parse(await arquivo.text())
      await enviarResultadoVisao(resultado)
      return
    }

    const respostaWorker = await fetchVision('/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Video-Name': arquivo.name,
      },
      body: arquivo,
    })
    const resultado = await respostaWorker.json()
    if (!respostaWorker.ok) {
      mensagemDev.value = resultado.erro || 'O vision-worker rejeitou o vídeo.'
      return
    }
    await enviarResultadoVisao(resultado)
  } catch (error) {
    resultadoVisao.value = null
    mensagemDev.value =
      'Não foi possível conectar ao vision-worker ou à API. Verifique se os serviços estão ativos.'
    notify(mensagemDev.value, 'error')
  }
}

const conectarRtsp = async () => {
  if (!rtspEnabled || !rtspCameraId.value) return
  processandoVisao.value = true
  mensagemDev.value = 'Consultando a câmera RTSP...'
  try {
    const resposta = await fetchVision('/rtsp/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ camera_id: rtspCameraId.value }),
    })
    const resultado = await resposta.json()
    mensagemDev.value = resultado.erro || (
      resposta.ok ? 'Câmera RTSP conectada.' : 'Câmera RTSP indisponível.'
    )
    notify(mensagemDev.value, resposta.ok ? 'success' : 'error')
  } catch {
    mensagemDev.value = 'Não foi possível conectar ao vision-worker.'
    notify(mensagemDev.value, 'error')
  } finally {
    processandoVisao.value = false
  }
}

const percentualOcupacao = computed(() =>
  Math.round((vagasOcupadas.value / totalVagasGlobal.value) * 100),
)
const dashOffsetVagas = computed(() => {
  const circunferencia = 282.7
  return circunferencia - circunferencia * (percentualOcupacao.value / 100)
})

const componenteFilho = computed(() => mapasDeComponente[tipoUsuario.value] || DashVisitante)

const textoPainel = computed(() => {
  if (tipoUsuario.value === 'visitante') return 'Painel de Visitas'
  if (tipoUsuario.value === 'admin') return 'Dashboard Administrador'
  if (tipoUsuario.value === 'seguranca') return 'Controle de Segurança'
  return 'Dashboard do Usuário'
})

const inicialUsuario = computed(() => {
  const p = tipoUsuario.value

  if (p === 'admin') return 'A'
  if (p === 'seguranca') return 'S'

  if (usuarioLogado.value?.nome) {
    const nomes = usuarioLogado.value.nome.trim().split(' ').filter(Boolean)
    if (nomes.length >= 2) {
      return (nomes[0][0] + nomes[1][0]).toUpperCase()
    }
    if (nomes.length === 1) {
      return nomes[0][0].toUpperCase()
    }
  }

  return 'U'
})

const textoMenuSessao = computed(() => {
  const p = tipoUsuario.value

  if (p === 'admin') return 'Sessão: Administrador'
  if (p === 'seguranca') return 'Sessão: Segurança'

  return usuarioLogado.value?.nome || `Sessão: ${p}`
})

const abrirConfiguracaoHeader = () => {
  if (tipoUsuario.value === 'admin') isModalConfigCampusAberto.value = true
  else isModalPerfilAberto.value = true
}

const acaoAdmin = (contexto: string) => {
  isDropdownAberto.value = false
  if (contexto === 'usuarios') isModalUsuariosAberto.value = true
  else if (contexto === 'escala') isModalEscalaAberto.value = true
  else if (contexto === 'relatorios') isModalRelatoriosAberto.value = true
}

const handleLogout = () => {
  clearAuth()
  window.location.href = '/'
}

const abrirCadastroNormal = () => {
  dadosCamera.value = null
  isModalVeiculoAberto.value = true
}
const abrirCadastroRapido = (dados: any) => {
  dadosCamera.value = dados
  isModalVeiculoAberto.value = true
}
const abrirEdicao = (dadoExistente: any) => {
  if (dadoExistente.dataVisita) {
    dadosCamera.value = {
      _id: dadoExistente._id,
      placa: dadoExistente.veiculo?.placa,
      marca: dadoExistente.veiculo?.marca,
      modelo: dadoExistente.veiculo?.modelo,
      cor: dadoExistente.veiculo?.cor,
      dataVisita: dadoExistente.dataVisita,
      horaVisita: dadoExistente.horaVisita,
    }
  } else {
    dadosCamera.value = {
      placaOriginal: dadoExistente.placa,
      placa: dadoExistente.placa,
      marca: dadoExistente.marca,
      modelo: dadoExistente.modelo,
      cor: dadoExistente.cor,
    }
  }
  isModalVeiculoAberto.value = true
}
const fecharModalVeiculo = () => {
  isModalVeiculoAberto.value = false
  dadosCamera.value = null
}
const atualizarPainelVeiculos = () => {
  if (!modoApresentacao) {
    window.location.reload()
    return
  }
  fecharModalVeiculo()
  versaoPainelDemo.value += 1
}

const receberNovoVeiculo = async (dadosFormulario: any) => {
  try {
    if (dadosFormulario.isModoPortaria) {
      const res = await fetchApi('/api/users/admin/acesso-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosFormulario),
      })
      if (!res.ok) throw new Error('Erro no backend ao registrar acesso manual')

      notify('Acesso manual liberado e registrado na tabela!', 'success')

      isModalVeiculoAberto.value = false
      dadosCamera.value = null

      registrarAcesso('manual_reset')
      return
    }

    if (dadosFormulario.isCadastroRapido) {
      const cadastro = await fetchApi('/api/users/admin/cadastro-rapido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomeUsuario: dadosFormulario.nomeMotorista,
          ...(modoApresentacao && { usuarioId: dadosFormulario.usuarioId }),
          placa: dadosFormulario.placa,
          marca: dadosFormulario.marca,
          modelo: dadosFormulario.modelo,
          cor: dadosFormulario.cor,
        }),
      })
      const cadastroData = await cadastro.json()
      if (!cadastro.ok) {
        notify(cadastroData.erro || (modoApresentacao ? 'Não foi possível atribuir o veículo.' : 'Não foi possível cadastrar o veículo.'), 'error')
        return
      }

      if (!modoApresentacao) {
        const liberacao = await fetchApi('/api/users/admin/acesso-manual', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            placa: dadosFormulario.placa,
            marca: dadosFormulario.marca,
            modelo: dadosFormulario.modelo,
            cor: dadosFormulario.cor,
            nomeMotorista: dadosFormulario.nomeMotorista,
            tipoMotorista: 'Cadastro rápido',
            isModoPortaria: true,
          }),
        })
        if (!liberacao.ok) throw new Error('Erro ao registrar liberação')
      }
      notify(modoApresentacao ? 'Veículo atribuído ao usuário e entrada registrada.' : 'Veículo cadastrado para o usuário e acesso liberado!', 'success')
      isModalVeiculoAberto.value = false
      dadosCamera.value = null
      registrarAcesso('manual_reset')
      return
    }

    const userId = usuarioLogado.value?.id

    if (!userId) {
      notify('Erro: ID do usuário não carregado na sessão.', 'error')
      return
    }

    let url = `/api/users/${userId}/veiculos`
    if (dadosFormulario.isAgendamento) {
      url = `/api/users/${userId}/visitas`
    }

    if (dadosCamera.value && dadosCamera.value._id) {
      const res = await fetchApi(`/api/users/visitas/${dadosCamera.value._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataVisita: dadosFormulario.dataVisita,
          horaVisita: dadosFormulario.horaVisita,
          veiculo: {
            placa: dadosFormulario.placa,
            marca: dadosFormulario.marca,
            modelo: dadosFormulario.modelo,
            cor: dadosFormulario.cor,
          },
        }),
      })
      if (!res.ok) throw new Error('Erro na edição')
      notify('Visita atualizada com sucesso!', 'success')
      atualizarPainelVeiculos()
      return
    }

    if (dadosCamera.value && dadosCamera.value.placaOriginal) {
      const res = await fetchApi(
        `/api/users/${userId}/veiculos/${dadosCamera.value.placaOriginal}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            placa: dadosFormulario.placa,
            marca: dadosFormulario.marca,
            modelo: dadosFormulario.modelo,
            cor: dadosFormulario.cor,
          }),
        },
      )
      if (!res.ok) throw new Error('Erro na edição do veículo')
      notify('Veículo atualizado com sucesso!', 'success')
      atualizarPainelVeiculos()
      return
    }

    const res = await fetchApi(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosFormulario),
    })

    const data = await res.json()

    if (!res.ok) {
      notify(`Erro do servidor: ${data.erro || 'Verifique o terminal do backend'}`, 'error')
      return
    }

    notify(
      dadosFormulario.isAgendamento ? 'Visita agendada com sucesso!' : 'Veículo salvo com sucesso!',
      'success',
    )

    isModalVeiculoAberto.value = false
    dadosCamera.value = null
    registrarAcesso('auto_reset')
    atualizarPainelVeiculos()
  } catch (error) {
    notify('Falha de conexão com a API. O backend está rodando?', 'error')
  }
}

const atualizarDadosLocais = (usuarioAtualizado: any) => {
  usuarioLogado.value = { ...usuarioLogado.value, ...usuarioAtualizado }
  if (!modoApresentacao) updateAuthUser(usuarioLogado.value)
}

const definirPapelTeste = (novoPapel: string) => {
  tipoUsuario.value = novoPapel
  isDropdownAberto.value = false
}

const statusEstacionamento = computed(() => {
  const p = percentualOcupacao.value

  if (p < 50) {
    return {
      texto: 'Tranquilo',
      descricao: 'Vagas amplamente disponíveis no campus.',
      corBg: 'bg-green-500',
      corText: 'text-green-600',
    }
  } else if (p < 85) {
    return {
      texto: 'Fluxo Intenso',
      descricao:
        'Alta movimentação de veículos no momento. Vagas podem ser mais difíceis de encontrar.',
      corBg: 'bg-[#FD7917]',
      corText: 'text-[#FD7917]',
    }
  } else {
    return {
      texto: 'Quase Lotado',
      descricao:
        'O estacionamento está operando na capacidade máxima. Considere alternativas nas ruas ao redor.',
      corBg: 'bg-red-500',
      corText: 'text-red-600',
    }
  }
})
</script>

<style scoped>
.animate-fadeIn {
  animation: fadeIn 0.3s ease-out forwards;
}
.animate-scaleUp {
  animation: scaleUp 0.15s ease-out forwards;
  transform-origin: top right;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes scaleUp {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
