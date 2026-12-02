<template>
  <div class="py-[6vw] sm:py-[3vw]">
    <!-- Cargando (los datos vienen del backend) -->
    <div v-if="!senator && cargando" class="flex flex-col items-center justify-center py-[10vw]">
      <div class="inline-block w-[3vw] h-[3vw] border-[0.25vw] border-senado-primary border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-[1vw] text-gray-500 text-[1.1vw]">Cargando senador...</p>
    </div>

    <!-- Error de carga -->
    <div v-else-if="error" class="text-center py-[8vw]">
      <h1 class="text-[2vw] font-bold text-senado-primary mb-[1vw]">No se pudo cargar el senador</h1>
      <p class="text-gray-600 text-[1.1vw]">{{ error }}</p>
      <button
        @click="recargar()"
        class="inline-block mt-[2vw] px-[3vw] py-[1.5vw] bg-senado-primary text-white rounded-[1vw] hover:opacity-90"
      >
        Reintentar
      </button>
    </div>

    <!-- No encontrado -->
    <div v-else-if="!senator" class="text-center py-[8vw]">
      <h1 class="text-[2vw] font-bold text-senado-primary mb-[1vw]">Senador no encontrado</h1>
      <p class="text-gray-600 text-[1.1vw]">
        No existe un senador con el identificador «{{ slug }}».
      </p>
      <NuxtLink to="/brigadas" class="inline-block mt-[2vw] text-senado-primary hover:underline font-medium">
        Ver el Pleno Camaral
      </NuxtLink>
    </div>

    <div v-else class="w-[92%] sm:w-[85%] mx-auto">
      <!-- Botón volver -->
      <button 
        @click="volver"
        class="inline-flex items-center text-senado-primary hover:underline mb-[3vw] sm:mb-[1.5vw] cursor-pointer text-[3.3vw] sm:text-[1.1vw]"
      >
        <span class="mr-[1vw] sm:mr-[0.5vw]">←</span>
        Volver atras
      </button>

      <!-- Tarjeta del senador -->
      <div class="bg-white rounded-[2vw] sm:rounded-[1.2vw] shadow-lg overflow-hidden">
        <!-- PRIMERA FILA: 3 columnas -->
        <div class="bg-[#EDEEED]">
          <div class="grid grid-cols-1 sm:grid-cols-12 border-b border-gray-200 w-[92%] sm:w-[85%] mx-auto gap-[2vw] sm:gap-0">
            <!-- Columna 1: Foto -->
            <div class="sm:col-span-3 p-[3vw] sm:p-[1.2vw] flex flex-col items-center justify-center">
              <div 
                class="cursor-pointer group relative"
                @click="abrirModal"
              >
                <img 
                  v-if="senator.foto"
                  :src="senator.foto" 
                  :alt="senator.name"
                  class="w-[25vw] sm:w-[10vw] h-[25vw] sm:h-[10vw] rounded-full object-cover border-[0.5vw] sm:border-[0.2vw] shadow-lg transition-transform duration-300 group-hover:scale-105"
                  :style="{ borderColor: senator.partyColor }"
                  @error="(e) => e.target.src = '/images/default-avatar.png'"
                />
                <div 
                  v-else
                  class="w-[25vw] sm:w-[10vw] h-[25vw] sm:h-[10vw] rounded-full flex items-center justify-center text-white text-[10vw] sm:text-[4vw] font-bold shadow-lg transition-transform duration-300 group-hover:scale-105"
                  :style="{ backgroundColor: senator.partyColor }"
                >
                  {{ getInitials(senator.name) }}
                </div>
                <div class="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                  <div class="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/70 text-white text-[2.4vw] sm:text-[0.8vw] px-[3vw] sm:px-[1.5vw] py-[1.5vw] sm:py-[0.8vw] rounded-[1.2vw] sm:rounded-[0.6vw] flex items-center gap-[1.5vw] sm:gap-[0.8vw]">
                    <svg class="w-[3vw] sm:w-[1.2vw] h-[3vw] sm:h-[1.2vw]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5h-4m4 0v-4m0 4l-5-5" />
                    </svg>
                    <span>Ampliar</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Columna 2: Nombre y cargo -->
            <div class="sm:col-span-6 py-[3vw] sm:py-[1.2vw] sm:ml-[-1vw] flex flex-col justify-center text-center sm:text-left">
              <h1 class="text-[5.4vw] sm:text-[1.8vw] font-bold text-senado-primary">{{ senator.name }}</h1>
              <p class="text-[3.3vw] sm:text-[1.1vw] text-black">Senador por {{ senator.department }}</p>
              <p v-if="senator.cargo" class="font-semibold text-[3vw] sm:text-[1vw] leading-tight">
                {{ senator.cargo }}
              </p>
            </div>

            <!-- Columna 3: Partido -->
            <div class="sm:col-span-3 flex flex-col items-center justify-center pb-[3vw] sm:pb-0">
              <!-- Se usa siempre la versión A COLOR del logo (los archivos
                   *Hover.svg son los que tienen los colores del partido;
                   los .svg base son gris/negro). Sin efectos de hover. -->
              <img
                v-if="getLogoPartidoColor(senator.partyShort)"
                :src="getLogoPartidoColor(senator.partyShort)"
                :alt="senator.partyShort"
                class="h-[16vw] sm:h-[6vw] w-auto object-contain"
                @error="(e) => e.target.style.display = 'none'"
              />
              <span 
                class="px-[2.4vw] sm:px-[1vw] py-[0.6vw] sm:py-[0.3vw] w-[22vw] sm:w-[10vw] rounded-full text-black text-[2.4vw] sm:text-[0.8vw] mt-[2vw] sm:mt-[1vw] text-center"
              >
                {{ senator.party?.toUpperCase() }}
              </span>
            </div>
          </div>
        </div>

        <!-- ============================================ -->
        <!-- TRABAJO LEGISLATIVO DEL SENADOR               -->
        <!-- 6 contadores: 2 legislación, 2 fiscalización, -->
        <!-- 2 gestión. Cada uno enlaza con el filtro.     -->
        <!-- ============================================ -->
        <div class="border-b border-gray-200 bg-[#FDFCF8]">
          <ConteosLegislativos
            v-if="senator.name && senator.slug"
            :nombre="senator.name"
            :slug="senator.slug"
          />
        </div>

        <!-- SEGUNDA FILA: 3 columnas iguales -->
        <div class="grid grid-cols-1 sm:grid-cols-3">
          <!-- Columna 1: Datos personales -->
          <div class="flex flex-col justify-center p-[3vw] sm:p-[1.2vw] border-b sm:border-r border-gray-200">
            <div class="space-y-[3vw] sm:space-y-[1vw] text-[2.7vw] sm:text-[0.9vw]">
              <div class="grid grid-cols-[40%_60%]">
                <span class="font-semibold text-gray-600">Fecha de Nacimiento:</span>
                <span class="text-gray-800">{{ senator.fechaNacimiento || 'No disponible' }}</span>
              </div>
              <div class="grid grid-cols-[40%_60%]">
                <span class="font-semibold text-gray-600">Nacido en:</span>
                <span class="text-gray-800">{{ senator.nacidoEn || senator.department }}</span>
              </div>
              <div class="grid grid-cols-[40%_60%]">
                <span class="font-semibold text-gray-600">Comision/Comité:</span>
                <span class="text-gray-800">{{ senator.comite || senator.comision || 'No disponible' }}</span>
              </div>
              <div v-if="senator.facebook || senator.twitter || senator.instagram || senator.youtube || senator.tiktok" class="grid grid-cols-[40%_60%]">
                <span class="font-semibold text-gray-600">Contacto:</span>
                <div class="flex gap-[1.5vw] sm:gap-[0.5vw] flex-wrap">
                  <a v-if="senator.facebook" :href="senator.facebook" target="_blank" rel="noopener noreferrer" class="w-[3.5em] sm:w-[2.2em] h-[3.5em] sm:h-[2.2em] rounded-full bg-black flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <svg class="w-[2.5em] sm:w-[1.5em] h-[2.5em] sm:h-[1.5em] text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </a>
                  <a v-if="senator.twitter" :href="senator.twitter" target="_blank" rel="noopener noreferrer" class="w-[3.5em] sm:w-[2.2em] h-[3.5em] sm:h-[2.2em] rounded-full bg-black flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <svg class="w-[2.5em] sm:w-[1.5em] h-[2.5em] sm:h-[1.5em] text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </a>
                  <a v-if="senator.instagram" :href="senator.instagram" target="_blank" rel="noopener noreferrer" class="w-[3.5em] sm:w-[2.2em] h-[3.5em] sm:h-[2.2em] rounded-full bg-black flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <svg class="w-[2.5em] sm:w-[1.5em] h-[2.5em] sm:h-[1.5em] text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                  </a>
                  <a v-if="senator.youtube" :href="senator.youtube" target="_blank" rel="noopener noreferrer" class="w-[3.5em] sm:w-[2.2em] h-[3.5em] sm:h-[2.2em] rounded-full bg-black flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <svg class="w-[2.5em] sm:w-[1.5em] h-[2.5em] sm:h-[1.5em] text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                  </a>
                  <a v-if="senator.tiktok" :href="senator.tiktok" target="_blank" rel="noopener noreferrer" class="w-[3.5em] sm:w-[2.2em] h-[3.5em] sm:h-[2.2em] rounded-full bg-black flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-[2.3em] sm:w-[1.4em] h-[2.3em] sm:h-[1.4em] text-white"><path d="M19.321 5.562a5.124 5.124 0 0 1-3.16-1.09A5.145 5.145 0 0 1 14.374 1h-3.09v13.195a2.49 2.49 0 1 1-2.49-2.49c.264 0 .518.043.756.12V8.68a5.583 5.583 0 0 0-.756-.05A5.58 5.58 0 1 0 14.374 14V7.545a8.186 8.186 0 0 0 4.947 1.66V5.562z"/></svg>
                  </a>
                </div>
              </div>
              <div class="grid grid-cols-[40%_60%]">
                <span class="font-semibold text-gray-600">Senador(a) Suplente:</span>
                <NuxtLink 
                  v-if="suplenteData" 
                  :to="`/senador/suplente/${suplenteData.slug}`" 
                  class="text-senado-primary hover:underline font-medium text-[2.7vw] sm:text-[0.9vw]"
                >
                  {{ suplenteData.name }}
                </NuxtLink>
                <span v-else class="text-gray-800">No disponible</span>
              </div>
            </div>
          </div>

          <!-- Columna 2: Mapa -->
          <div class="p-[3vw] sm:p-[1.2vw] border-b sm:border-r border-gray-200 flex flex-col items-center justify-start">
            <h3 class="text-[3vw] sm:text-[1vw] font-semibold text-gray-600 mb-[2vw] sm:mb-[1vw] text-left w-full">DISTRITO ELECTORAL</h3>
            <img 
              :src="getMapaDepartamento(senator.department)" 
              :alt="'Mapa de ' + senator.department"
              class="h-[30vw] sm:h-[14vw] w-auto object-contain"
              @error="(e) => e.target.src = '/images/mapa-default.svg'"
            />
          </div>

          <!-- Columna 3: Asiento en el Hemiciclo -->
          <div class="p-[3vw] sm:p-[1.2vw] flex flex-col justify-center">
            <h3 class="text-[3vw] sm:text-[1vw] font-semibold text-gray-600 text-left w-full">CURUL EN EL HEMICICLO</h3>
            <div class="flex flex-col items-center">
              <img 
                :src="getAsientoHemiciclo(senator.seatNumber)" 
                :alt="'Curul ' + senator.seatNumber"
                class="h-[35vw] sm:h-[14vw] w-[42vw] sm:w-[17vw] object-contain"
                @error="(e) => e.target.src = ''"
              />
              <span class="text-[3vw] sm:text-[1vw] font-bold text-senado-primary text-right w-full translate-y-[-4vw] sm:translate-y-[-1.5vw]">Curul {{ senator.seatNumber }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- PROYECTOS DE LEY DESTACADOS -->
      <div v-if="senator.proyectosLey && senator.proyectosLey.lista && senator.proyectosLey.lista.length > 0" 
           class="bg-white rounded-[2vw] sm:rounded-[1.2vw] shadow-lg overflow-hidden mt-[3vw] sm:mt-[1.5vw]">
        <div class="bg-[#EDEEED] border-b border-gray-200 px-[3vw] sm:px-[1.5vw] py-[2vw] sm:py-[1vw]">
          <div class="flex flex-wrap items-center justify-between gap-[2vw] sm:gap-[1vw]">
            <h2 class="text-[4vw] sm:text-[1.5vw] font-bold text-senado-primary flex items-center gap-[2vw] sm:gap-[1vw]">
              <Icon name="mdi:star" class="w-[5vw] sm:w-[1.5vw] h-[5vw] sm:h-[1.5vw] text-senado-primary" />
              <span>Proyectos de Ley Destacados</span>
            </h2>
            <div class="flex items-center gap-[2vw] sm:gap-[1vw]">
              <span v-if="senator.proyectosLey.cantidad > 3" 
                    class="text-[2vw] sm:text-[0.7vw] font-medium text-senado-primary bg-senado-primary/10 px-[2vw] sm:px-[1vw] py-[0.3vw] sm:py-[0.2vw] rounded-full">
                {{ senator.proyectosLey.cantidad }} proyectos presentados
              </span>
              <span v-else 
                    class="text-[2vw] sm:text-[0.7vw] font-medium text-senado-primary bg-senado-primary/10 px-[2vw] sm:px-[1vw] py-[0.3vw] sm:py-[0.2vw] rounded-full">
                {{ senator.proyectosLey.cantidad }} proyecto{{ senator.proyectosLey.cantidad > 1 ? 's' : '' }}
              </span>
            </div>
          </div>
        </div>
        
        <div class="p-[3vw] sm:p-[1.5vw]">
          <ul class="space-y-[1.5vw] sm:space-y-[0.6vw]">
            <li v-for="(proyecto, index) in proyectosDestacados" 
                :key="index"
                class="text-[2.7vw] sm:text-[0.9vw] text-gray-700 flex items-start gap-[2vw] sm:gap-[0.8vw]">
              <Icon name="mdi:check-circle" class="w-[2.5vw] sm:w-[1vw] h-[2.5vw] sm:h-[1vw] text-senado-primary flex-shrink-0 mt-[0.2vw] sm:mt-[0.1vw]" />
              <span>{{ proyecto }}</span>
            </li>
          </ul>

          <div v-if="senator.proyectosLey.lista.length > 3" 
               class="mt-[2.5vw] sm:mt-[1vw] pt-[2vw] sm:pt-[0.8vw] border-t border-gray-200">
            <div class="flex items-center gap-[2vw] sm:gap-[0.8vw] text-[2.4vw] sm:text-[0.8vw] text-gray-500">
              <Icon name="mdi:information" class="w-[4vw] sm:w-[1.2vw] h-[4vw] sm:h-[1.2vw] text-senado-primary flex-shrink-0" />
              <span>
                Se muestran los <strong>3 proyectos más destacados</strong> de un total de 
                <strong> {{ senator.proyectosLey.cantidad }}</strong> proyectos presentados por el senador.
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 🔥 NOTICIAS RELACIONADAS CON EL SENADOR -->
      <!-- <NoticiasSenador 
        :senador-id="senator.id" 
        :nombre-senador="senator.name"
        :limit="6"
      /> -->
    </div>

    <!-- MODAL PARA VER FOTO -->
    <Teleport to="body">
      <transition
        enter-active-class="transition-opacity duration-300 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div 
          v-if="modalAbierto"
          class="fixed inset-0 z-[999999] bg-black/80 flex items-center justify-center p-[6vw] sm:p-[4vw]"
          @click="cerrarModal"
        >
          <div class="relative max-w-[90vw] sm:max-w-[80vw] max-h-[85vh] flex items-center justify-center" @click.stop>
            <div class="relative">
              <img 
                v-if="senator?.foto"
                :src="senator.foto" 
                :alt="senator.name"
                class="max-w-[85vw] sm:max-w-[70vw] max-h-[75vh] object-contain rounded-[2vw] sm:rounded-[1vw] shadow-2xl"
              />
              <div 
                v-else
                class="w-[50vw] sm:w-[20vw] h-[50vw] sm:h-[20vw] rounded-full flex items-center justify-center text-white text-[15vw] sm:text-[5vw] font-bold shadow-2xl"
                :style="{ backgroundColor: senator?.partyColor || '#611717' }"
              >
                {{ getInitials(senator?.name || '') }}
              </div>
            </div>
            
            <button 
              @click="cerrarModal"
              class="absolute top-[-4vw] sm:top-[-1.5vw] right-[-4vw] sm:right-[-1.5vw] text-white hover:text-gray-300 transition-colors text-[6vw] sm:text-[2vw] bg-black/50 hover:bg-black/70 rounded-full w-[8vw] sm:w-[2.5vw] h-[8vw] sm:h-[2.5vw] flex items-center justify-center"
            >
              ✕
            </button>
            
            <div class="absolute bottom-[-8vw] sm:bottom-[-3vw] left-1/2 -translate-x-1/2 bg-black/70 text-white text-[2.4vw] sm:text-[0.9vw] px-[4vw] sm:px-[2vw] py-[1.5vw] sm:py-[0.8vw] rounded-[1.5vw] sm:rounded-[0.6vw] text-center backdrop-blur-sm whitespace-nowrap max-w-[80vw] sm:max-w-none">
              <span class="font-bold">{{ senator?.name }}</span>
              <span class="mx-[1.5vw] sm:mx-[0.8vw] text-gray-400">|</span>
              <span>Senador por {{ senator?.department }}</span>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useSenadores } from '~/composables/useSenadores'
import NoticiasSenador from '~/components/NoticiasSenador.vue'
import ConteosLegislativos from '~/components/senador/ConteosLegislativos.vue'

const route = useRoute()
const { getSenadorBySlug, getSuplenteByTitularId, cargando, error } = useSenadores()
const { recargar } = usePlenoCamaral()

const slug = computed(() => route.params.slug)
const modalAbierto = ref(false)

const senator = computed(() => {
  return getSenadorBySlug(slug.value)
})

// ==========================================
// RED DE SEGURIDAD
//
// Si al entrar no hay datos y sigue "cargando" pasado un tiempo, se fuerza
// una recarga. Así el enlace directo nunca queda con el spinner eterno,
// ni siquiera si la carga SSR quedó interrumpida.
// ==========================================
let temporizador = null

onMounted(() => {
  temporizador = setTimeout(() => {
    if (!senator.value) {
      console.warn('⚠️ [senador] Sin datos tras 3s, reintentando carga forzada')
      recargar()
    }
  }, 3000)
})

onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador)
})

const proyectosDestacados = computed(() => {
  if (!senator.value?.proyectosLey?.lista) return []
  return senator.value.proyectosLey.lista.slice(0, 3)
})

const suplenteData = computed(() => {
  if (!senator.value) return null
  return getSuplenteByTitularId(senator.value.id)
})

const volver = () => {
  if (window.history.length > 1) {
    window.history.back()
  } else {
    navigateTo('/')
  }
}

const abrirModal = () => {
  modalAbierto.value = true
  document.body.style.overflow = 'hidden'
}

const cerrarModal = () => {
  modalAbierto.value = false
  document.body.style.overflow = 'auto'
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && modalAbierto.value) {
    cerrarModal()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = 'auto'
})

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

const getMapaDepartamento = (departamento) => {
  const mapas = {
    'Beni': '/mapas/Beni.svg',
    'Cochabamba': '/mapas/Cochabamba.svg',
    'La Paz': '/mapas/LaPaz.svg',
    'Oruro': '/mapas/Oruro.svg',
    'Pando': '/mapas/Pando.svg',
    'Potosí': '/mapas/Potosi.svg',
    'Santa Cruz': '/mapas/SantaCruz.svg',
    'Chuquisaca': '/mapas/Sucre.svg',
    'Tarija': '/mapas/TarijaMapa.svg'
  }
  return mapas[departamento] || '/mapas/default.svg'
}

// Los archivos viven en /public/logos FuerzasPoliticas/ (con espacio).
//
// ⚠️ IMPORTANTE: la versión A COLOR del logo son los archivos `*Hover.svg`.
// Los `.svg` base (PDC.svg, Libre.svg…) están en gris/negro y NO deben usarse
// para mostrar el partido.
const LOGO_BASE = '/logos%20FuerzasPoliticas/'

const LOGOS_COLOR = {
  PDC: 'PDCHover.svg',
  UNIDAD: 'AlianzaUnidadHover.svg',
  LIBRE: 'LibreHover.svg',
  APB: 'SumateHover.svg'
}

/**
 * Logo A COLOR del partido (siempre el mismo, sin estados hover).
 * Tolera variantes en `partyShort`: "LIBRE", "Libre", "libre"…
 */
const getLogoPartidoColor = (partyShort) => {
  const clave = String(partyShort || '').trim().toUpperCase()
  const archivo = LOGOS_COLOR[clave]
  return archivo ? `${LOGO_BASE}${archivo}` : ''
}

const getAsientoHemiciclo = (seatNumber) => {
  const asientos = {
    1: '/hemiciclo/1WilderVeliz.svg',
    2: '/hemiciclo/2JudithGarci╠üa.svg',
    3: '/hemiciclo/3ClaudiaMallon.svg',
    4: '/hemiciclo/4WandaMedrano.svg',
    5: '/hemiciclo/5JoseOrmachea.svg',
    6: '/hemiciclo/6SoledadChapeton.svg',
    7: '/hemiciclo/7NicanorCochisvg.svg',
    8: '/hemiciclo/8TomasaYarhui.svg',
    9: '/hemiciclo/9AbdonPorcel.svg',
    10: '/hemiciclo/10BerthaCartagena.svg',
    11: '/hemiciclo/11BrankoMarinkovic.svg',
    12: '/hemiciclo/12KhatiaQuiroga.svg',
    13: '/hemiciclo/13TatianaAnez.svg',
    14: '/hemiciclo/14PaolaLopez.svg',
    15: '/hemiciclo/15BettyCanaviri.svg',
    16: '/hemiciclo/16TeresaAlarcon.svg',
    17: '/hemiciclo/17MarcelinoFlores.svg',
    18: '/hemiciclo/18BerthaNurmy.svg',
    19: '/hemiciclo/19ErickSoruco.svg',
    20: '/hemiciclo/20JoseRoca.svg',
    21: '/hemiciclo/21KarinaVelasco.svg',
    22: '/hemiciclo/22ErnestoSuarez.svg',
    23: '/hemiciclo/23AnaCrispin.svg',
    24: '/hemiciclo/24DiegoRomana.svg',
    25: '/hemiciclo/25CarolCarlo.svg',
    26: '/hemiciclo/26MonicaPuerta.svg',
    27: '/hemiciclo/27ElianaAcosta.svg',
    28: '/hemiciclo/28DanielOrtiz.svg',
    29: '/hemiciclo/29IsabelMoreno.svg',
    30: '/hemiciclo/30CesarMentasti.svg',
    31: '/hemiciclo/31RosalvaRomero.svg',
    32: '/hemiciclo/32DiegoAvila.svg',
    33: '/hemiciclo/33YasminEstivariz.svg',
    34: '/hemiciclo/34FreddyCastillo.svg',
    35: '/hemiciclo/35MariaAlcon.svg',
    36: '/hemiciclo/36JoseSanchez.svg'
  }
  return asientos[seatNumber] || ''
}
</script>

<style scoped>
/* Sin estilos especiales: el logo del partido y su pastilla de color
   se muestran siempre, sin depender de :hover. */
</style>