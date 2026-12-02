<template>
  <div class="senate-chamber" @mouseleave="handleMouseLeave">
    <div class="background-container">
      <!-- ========================================== -->
      <!-- BUSCADOR DE SENADORES (Tailwind puro)      -->
      <!--                                             -->
      <!-- Ancho: justo el necesario para el texto.   -->
      <!-- El placeholder mide ~292px y el padding    -->
      <!-- de la lupa y el botón suman 84px, así que  -->
      <!-- 26rem (416px) lo deja con un margen     -->
      <!-- mínimo sin estirarse.                      -->
      <!-- ========================================== -->
      <div class="w-full flex justify-center px-3 pb-4">
        <div class="relative w-full max-w-[26rem]">
          <!-- Lupa -->
          <svg
            class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-[#611717]"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>

          <!-- Campo -->
          <input
            v-model="busquedaSenador"
            type="text"
            class="w-full rounded-full border border-gray-400 bg-white py-2.5 pl-11 pr-10 text-sm md:text-base text-gray-700 placeholder-gray-400 outline-none transition focus:border-[#611717] focus:ring-2 focus:ring-[#611717]/20"
            placeholder="Filtrar trabajo legislativo por senador(a)"
            autocomplete="off"
            @input="onBuscarSenador"
            @focus="sugerenciasVisibles = true"
            @blur="ocultarSugerencias"
            @keydown.enter.prevent="irAlPrimerResultado"
            @keydown.esc="limpiarBusquedaSenador"
          />

          <!-- Botón limpiar -->
          <button
            v-if="busquedaSenador"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 hover:text-[#611717] transition-colors"
            title="Limpiar"
            @mousedown.prevent
            @click="limpiarBusquedaSenador"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="w-full h-full">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- Sugerencias -->
          <div
            v-if="sugerenciasVisibles && resultadosSenadores.length > 0"
            class="absolute top-full left-0 right-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl"
          >
            <button
              v-for="s in resultadosSenadores"
              :key="s.id"
              type="button"
              class="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#611717]/5"
              @mousedown.prevent="irAlSenador(s)"
            >
              <img
                :src="s.foto || defaultAvatar"
                :alt="s.name"
                class="w-10 h-10 shrink-0 rounded-full border-2 border-[#611717] object-cover"
                @error="(e) => (e.target.src = defaultAvatar)"
              />
              <span class="flex min-w-0 flex-col">
                <span class="text-sm font-bold leading-tight text-[#611717] break-words">
                  {{ s.name }}
                </span>
                <span class="text-xs leading-snug text-gray-500 break-words">
                  {{ s.department }}<template v-if="s.partyShort"> · {{ s.partyShort }}</template>
                </span>
              </span>
            </button>
          </div>

          <!-- Sin resultados -->
          <div
            v-else-if="sugerenciasVisibles && busquedaSenador.trim().length >= 2 && resultadosSenadores.length === 0"
            class="absolute top-full left-0 right-0 z-50 mt-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-xs text-gray-500 shadow-xl"
          >
            No se encontró ningún senador con ese nombre
          </div>
        </div>
      </div>

      <!-- ========================================== -->
      <!-- BOTÓN TITULARES/SUPLENTES                  -->
      <!-- ========================================== -->
      <div class="botones-padre">
        <div class="toggle-container" role="group">
          <button
            @click="setTipoVisualizacion('titulares')"
            class="toggle-btn toggle-btn-left"
            :class="{ 'toggle-btn-active': tipoVisualizacion === 'titulares' }"
          >
            Titulares
          </button>
          <button
            @click="setTipoVisualizacion('suplentes')"
            class="toggle-btn toggle-btn-right"
            :class="{ 'toggle-btn-active': tipoVisualizacion === 'suplentes' }"
          >
            Suplentes
          </button>
        </div>
        
        <!-- Indicador de filtro activo -->
        <div v-if="filtroPartido" class="filtro-activo">
          <span class="filtro-label">Filtrando por:</span>
          <span class="filtro-nombre">{{ getNombrePartido(filtroPartido) }}</span>
          <span class="filtro-count">({{ filteredSeats.filter(s => !s.filteredOut).length }} senadores)</span>
          <button @click="filtroPartido = null" class="filtro-cerrar">✕</button>
        </div>
      </div>

      <div class="hemicycle-wrapper">
        <div class="hemicycle-container">
          <svg 
            class="hemicycle-svg" 
            viewBox="250 200 700 400" 
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            @mousemove="updateTooltipPosition"
            style="cursor: default;"
          >
            <!-- ========================================== -->
            <!-- IMAGEN DE FONDO (marca de agua)            -->
            <!-- ========================================== -->
            <defs>
              <pattern 
                id="hemicicloBg" 
                patternUnits="userSpaceOnUse" 
                x="0" 
                y="0" 
                width="1200" 
                height="800"
              >
                <image 
                  href="/background/hemiciclo.jpeg" 
                  x="0" 
                  y="0" 
                  width="1200" 
                  height="800" 
                  preserveAspectRatio="xMidYMid meet"
                  opacity="0.15"
                  filter="grayscale(1)"
                />
              </pattern>
            </defs>
            
            <!-- Fondo con la imagen - cubriendo todo el viewBox -->
            <rect x="0" y="0" width="1200" height="800" fill="url(#hemicicloBg)" />

            <!-- ========================================== -->
            <!-- DIRECTIVA (CENTRO) - SIEMPRE TITULARES     -->
            <!-- Los IDs y datos vienen de /api/legisladores/directiva -->
            <!-- ========================================== -->
            <g>
              <g v-for="asiento in asientosDirectiva" :key="asiento.id">
                <circle
                  :cx="asiento.x"
                  :cy="asiento.y"
                  :r="asiento.esPresidente ? 22 : 20"
                  :fill="getColorDirectiva(asiento.id)"
                  stroke="white"
                  :stroke-width="asiento.esPresidente ? 2.5 : 2"
                  class="senator-circle directive-seat"
                  :class="{
                    'selected': hoveredSeat?.id === asiento.id,
                    'filtered-out': getSeatFilteredOut(asiento.id)
                  }"
                  style="cursor: pointer;"
                  @click="goToSenator(asiento.id, true)"
                  @mouseenter="handleMouseEnter(getSeatDirectiva(asiento.id), $event)"
                  @mouseleave="handleMouseLeave"
                />
                <text
                  :x="asiento.x"
                  :y="asiento.y + 5"
                  text-anchor="middle"
                  fill="white"
                  font-size="14"
                  font-weight="bold"
                  class="seat-number"
                >{{ asiento.seatNumber }}</text>
              </g>

              <!-- ========================================== -->
              <!-- ARCO - TODOS LOS 36 ASIENTOS              -->
              <!-- ========================================== -->
              <g v-for="seat in filteredSeats" :key="seat.id">
                <circle
                  :cx="seat.x" :cy="seat.y" r="20"
                  :fill="seat.filteredOut ? '#e5e7eb' : (seat.partyColor || '#e5e7eb')"
                  stroke="white" stroke-width="2"
                  class="senator-circle"
                  :class="{ 
                    'selected': hoveredSeat?.id === seat.id,
                    'suplente': tipoVisualizacion === 'suplentes' && !seat.isEmpty,
                    'empty-seat': seat.isEmpty,
                    'filtered-out': seat.filteredOut
                  }"
                  style="cursor: pointer;"
                  @click="goToSenator(seat.id, false)"
                  @mouseenter="handleMouseEnter(seat, $event)"
                  @mouseleave="handleMouseLeave"
                />
                <text
                  :x="seat.x" :y="seat.y + 5"
                  text-anchor="middle"
                  :fill="seat.filteredOut ? '#ccc' : 'white'"
                  font-size="14"
                  font-weight="bold"
                  class="seat-number"
                  :class="{ 'text-muted': seat.filteredOut }"
                >
                  {{ seat.seatNumber }}
                </text>
              </g>
            </g>
          </svg>
          
          <!-- ========================================== -->
          <!-- TOOLTIP - CON POSICIÓN INTELIGENTE         -->
          <!-- ========================================== -->
          <div 
            v-if="hoveredSeat && !isNavigating" 
            class="tooltip-padre"
            :style="tooltipStyle"
          >
            <div class="tooltip-header">
              <div class="seat-photo">
                <img 
                  :src="hoveredSeat.fotoActual || defaultAvatar" 
                  :alt="hoveredSeat.nombreActual || hoveredSeat.name"
                  class="foto-senador"
                  width="80"
                  height="80"
                  decoding="async"
                  fetchpriority="high"
                  :style="{ borderColor: hoveredSeat.partyColor || '#ccc' }"
                  @error="(e) => e.target.src = defaultAvatar"
                />
              </div>
              <div class="senator-info">
                <h4 class="nombre-senador">{{ hoveredSeat.nombreActual || hoveredSeat.name }}</h4>
                <div class="party-badge" :style="{ backgroundColor: hoveredSeat.partyColor + '20', color: hoveredSeat.partyColor || '#666' }">
                  {{ hoveredSeat.partyShort || 'Sin partido' }}
                </div>
                <div v-if="tipoVisualizacion === 'suplentes' && hoveredSeat.suplenteDe && !hoveredSeat.esDirectiva" class="suplente-de">
                  Suplente de: {{ hoveredSeat.suplenteDe }}
                </div>
                <div v-if="hoveredSeat.isEmpty" class="sin-suplente">
                  Sin suplente
                </div>
              </div>
            </div>
            <div class="tooltip-body">
              <div class="info-row">
                <span class="label">Departamento:</span>
                <span class="value">{{ hoveredSeat.department || '-' }}</span>
              </div>
              <div class="info-row" v-if="hoveredSeat.comite || hoveredSeat.comision">
                <span class="label">Comité/Comisión:</span>
                <span class="value">{{ hoveredSeat.comite || hoveredSeat.comision }}</span>
              </div>
              <div class="info-row" v-if="hoveredSeat.cargo">
                <span class="label">Cargo:</span>
                <span class="value cargo-value" :style="{ color: hoveredSeat.partyColor || '#611717' }">
                  {{ hoveredSeat.cargo }}
                </span>
              </div>
              <div class="info-row link-row" v-if="tipoVisualizacion === 'titulares' && hoveredSeat.tipo === 'titular' && hoveredSeat.suplenteId">
                <span class="label">Suplente:</span>
                <NuxtLink 
                  :to="`/senador/suplente/${getSuplenteSlug(hoveredSeat.suplenteId)}`" 
                  class="value link-value"
                >
                  {{ getSuplenteNombre(hoveredSeat.suplenteId) }}
                </NuxtLink>
              </div>
              <div class="info-row link-row" v-if="tipoVisualizacion === 'suplentes' && hoveredSeat.tipo === 'suplente' && hoveredSeat.titularId">
                <span class="label">Titular:</span>
                <NuxtLink 
                  :to="`/senador/${getTitularSlug(hoveredSeat.titularId)}`" 
                  class="value link-value"
                >
                  {{ getTitularNombre(hoveredSeat.titularId) }}
                </NuxtLink>
              </div>
              <div class="hint">🖱️ Click para ver más detalles</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- LEYENDA DE PARTIDOS - ORDENADA             -->
    <!-- ========================================== -->
    <div v-if="!ocultarLeyenda" class="leyenda-padre">
      <div 
        v-for="partido in partidosOrdenados" 
        :key="partido.nombre"
        class="legend-item"
        :class="{ 'active': filtroPartido === partido.nombreOriginal }"
        @click="toggleFiltro(partido.nombreOriginal)"
      >
        <span class="legend-number" :style="{ color: filtroPartido === partido.nombreOriginal ? partido.color : '#000000' }">
          {{ partido.cantidad }}
        </span>
        <div class="legend-color" :style="{ backgroundColor: partido.color }"></div>
        <span class="legend-text text-[2.1vw] sm:text-[1.8vw]" :style="{ color: filtroPartido === partido.nombreOriginal ? partido.color : '#333' }">
          {{ partido.nombre }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePlenoCamaral } from '~/composables/usePlenoCamaral'

const router = useRouter()

// ⚡ El pleno (titulares, suplentes) viene del backend.
// Antes se usaba la lista estática `~/data/senadores`, que no reflejaba
// los cambios hechos desde el CMS (fotos, nombres, partido…).
const { estado: plenoState, cargar: cargarPleno } = usePlenoCamaral()
const senadores = computed(() => plenoState.value.senadores)

const props = defineProps({
  filtroDepartamentoExterno: {
    type: String,
    default: null
  },
  ocultarLeyenda: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:stats', 'update:filtroPartido'])

// ============================================
// CONSTANTES
// ============================================
const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2250%22 fill=%22%23e5e7eb%22/%3E%3Ctext x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2240%22 font-family=%22sans-serif%22%3E👤%3C/text%3E%3C/svg%3E'

// URL del backend (misma convención que el resto del proyecto)
const runtimeConfig = useRuntimeConfig()
const API_BASE_URL = runtimeConfig.public.apiUrl
  ? runtimeConfig.public.apiUrl.replace(/\/api\/?$/, '')
  : 'https://demoback.senado.gob.bo'

// ============================================
// DIRECTIVA CAMARAL (desde el backend)
// ============================================
/**
 * Estructura que devuelve GET /api/legisladores/directiva:
 *   data: { presidente: {...}, vicepresidencias: [...], secretarias: [...] }
 *
 * Cada miembro trae los campos del modelo Senador: id, name, slug, foto,
 * party, partyShort, partyColor, department, cargo, etc.
 */
const directiva = ref({ presidente: null, vicepresidencias: [], secretarias: [] })
const directivaCargada = ref(false)

/** Lista plana de los 6 integrantes de la directiva. */
const miembrosDirectiva = computed(() => {
  const d = directiva.value
  if (!d) return []
  const lista = []
  if (d.presidente && d.presidente.id) lista.push(d.presidente)
  for (const v of (d.vicepresidencias || [])) if (v && v.id) lista.push(v)
  for (const s of (d.secretarias || [])) if (s && s.id) lista.push(s)
  return lista
})

/**
 * IDs de los senadores que van al centro del hemiciclo.
 * Si el API respondió, se usan sus IDs. Si no, se mantiene el fallback
 * estático para que el componente nunca quede vacío.
 */
const DIRECTIVA_IDS_FALLBACK = [6, 12, 13, 24, 32, 33]

const directivaIds = computed(() => {
  const ids = miembrosDirectiva.value.map((m) => m.id).filter((id) => id != null)
  if (ids.length > 0) return ids

  // Fallback: los ids que trae el endpoint público del pleno
  const desdePleno = plenoState.value.directivaIds
  if (desdePleno && desdePleno.length > 0) return desdePleno

  return DIRECTIVA_IDS_FALLBACK
})

/** Buscar un miembro de la directiva por su ID de senador. */
const getMiembroDirectiva = (id) => {
  return miembrosDirectiva.value.find((m) => m.id === id) || null
}

/** Resuelve la URL de la foto del backend (para rutas relativas). */
const getFotoUrl = (foto) => {
  if (!foto) return defaultAvatar
  if (foto.startsWith('http://') || foto.startsWith('https://')) return foto
  if (foto.startsWith('data:')) return foto
  return `${API_BASE_URL}${foto.startsWith('/') ? '' : '/'}${foto}`
}

const cargarDirectiva = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/legisladores/directiva`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const json = await res.json()
    if (json && json.success && json.data) {
      directiva.value = {
        presidente: json.data.presidente || null,
        vicepresidencias: Array.isArray(json.data.vicepresidencias) ? json.data.vicepresidencias : [],
        secretarias: Array.isArray(json.data.secretarias) ? json.data.secretarias : []
      }
      directivaCargada.value = true
      console.log('✅ [DescubraSenado] Directiva cargada del backend')
    }
  } catch (err) {
    // No debe romper el componente: se usa el fallback estático
    console.warn('⚠️ [DescubraSenado] Directiva no disponible, se usa fallback:', err?.message || err)
    directivaCargada.value = false
  }
}

// ============================================
// ESTADO
// ============================================
const hoveredSeat = ref(null)
const tooltipPosition = ref({ x: 0, y: 0 })
const tooltipSide = ref('right')
const isNavigating = ref(false)
const filtroPartido = ref(null)
const tipoVisualizacion = ref('titulares')

// ============================================
// BUSCADOR DE SENADORES
//
// Busca por nombre entre titulares y suplentes. Al elegir una sugerencia
// (o pulsar Enter con un resultado) navega directo al perfil.
//
// La búsqueda ignora tildes y mayúsculas: "crispin" encuentra "Crispín".
// ============================================
const busquedaSenador = ref('')
const sugerenciasVisibles = ref(false)

/** Quita tildes y pasa a minúsculas para comparar. */
const normalizarTexto = (t) =>
  String(t || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

/** Senadores que coinciden con lo escrito (máximo 8 sugerencias). */
const resultadosSenadores = computed(() => {
  const q = normalizarTexto(busquedaSenador.value)
  if (q.length < 2) return []

  return senadores.value
    .filter((s) => s.name && normalizarTexto(s.name).includes(q))
    // Titulares primero, luego por nombre
    .sort((a, b) => {
      if (a.tipo !== b.tipo) return a.tipo === 'titular' ? -1 : 1
      return String(a.name).localeCompare(String(b.name), 'es')
    })
    .slice(0, 8)
})

const onBuscarSenador = () => {
  sugerenciasVisibles.value = true
}

/** Cierra la lista con un pequeño retardo para permitir el clic. */
const ocultarSugerencias = () => {
  setTimeout(() => { sugerenciasVisibles.value = false }, 150)
}

const limpiarBusquedaSenador = () => {
  busquedaSenador.value = ''
  sugerenciasVisibles.value = false
}

/** Navega al perfil del senador elegido. */
const irAlSenador = (senador) => {
  if (!senador || !senador.slug) return

  if (isNavigating.value) return
  isNavigating.value = true

  if (senador.tipo === 'suplente') {
    router.push(`/senador/suplente/${senador.slug}`)
  } else {
    router.push(`/senador/${senador.slug}`)
  }

  limpiarBusquedaSenador()
}

/** Enter: abre el primer resultado. */
const irAlPrimerResultado = () => {
  if (resultadosSenadores.value.length > 0) {
    irAlSenador(resultadosSenadores.value[0])
  }
}

// ============================================
// FUNCIONES PARA GUARDAR/RESTAURAR ESTADO
// ============================================
const guardarEstado = () => {
  if (process.client) {
    sessionStorage.setItem('tipoVisualizacion', tipoVisualizacion.value)
    if (filtroPartido.value) {
      sessionStorage.setItem('filtroPartido', filtroPartido.value)
    } else {
      sessionStorage.removeItem('filtroPartido')
    }
    sessionStorage.setItem('scrollPosicion', window.scrollY.toString())
  }
}

const restaurarEstado = () => {
  if (process.client) {
    const tipoGuardado = sessionStorage.getItem('tipoVisualizacion')
    if (tipoGuardado === 'titulares' || tipoGuardado === 'suplentes') {
      tipoVisualizacion.value = tipoGuardado
    }
    const filtroGuardado = sessionStorage.getItem('filtroPartido')
    if (filtroGuardado) {
      filtroPartido.value = filtroGuardado
    }
    const scrollPos = sessionStorage.getItem('scrollPosicion')
    if (scrollPos) {
      setTimeout(() => {
        window.scrollTo({
          top: parseInt(scrollPos),
          behavior: 'smooth'
        })
        sessionStorage.removeItem('scrollPosicion')
      }, 300)
    }
  }
}

// ============================================
// SEAT POSITIONS PARA EL ARCO (36 posiciones)
// ============================================
const seatPositionsArco = [
  // upperLeft (7)
  { x: 399, y: 303 }, { x: 405, y: 343 }, { x: 421, y: 380 },
  { x: 445, y: 412 }, { x: 477, y: 436 }, { x: 513, y: 455 },
  { x: 553, y: 465 },
  // upperRight (7)
  { x: 647, y: 465 }, { x: 687, y: 455 }, { x: 723, y: 436 },
  { x: 755, y: 412 }, { x: 779, y: 380 }, { x: 795, y: 343 },
  { x: 801, y: 303 },
  // lowerLeft (11)
  { x: 280, y: 252 }, { x: 283, y: 301 }, { x: 292, y: 349 },
  { x: 307, y: 395 }, { x: 328, y: 438 }, { x: 355, y: 477 },
  { x: 388, y: 511 }, { x: 423, y: 538 }, { x: 464, y: 559 },
  { x: 507, y: 573 }, { x: 553, y: 580 },
  // lowerRight (11)
  { x: 647, y: 580 }, { x: 693, y: 573 }, { x: 736, y: 559 },
  { x: 777, y: 538 }, { x: 812, y: 511 }, { x: 845, y: 477 },
  { x: 872, y: 438 }, { x: 893, y: 395 }, { x: 908, y: 349 },
  { x: 917, y: 301 }, { x: 920, y: 252 }
]

// ============================================
// FUNCIONES
// ============================================
const esDirectiva = (id) => directivaIds.value.includes(id)

const getSuplenteNombre = (suplenteId) => {
  if (!suplenteId) return null
  const s = senadores.value.find(s => s.id === suplenteId && s.tipo === 'suplente')
  return s?.name || null
}

const getSuplenteSlug = (suplenteId) => {
  if (!suplenteId) return null
  const s = senadores.value.find(s => s.id === suplenteId && s.tipo === 'suplente')
  return s?.slug || null
}

const getTitularNombre = (titularId) => {
  if (!titularId) return null
  const s = senadores.value.find(s => s.id === titularId && s.tipo === 'titular')
  return s?.name || null
}

const getTitularSlug = (titularId) => {
  if (!titularId) return null
  const s = senadores.value.find(s => s.id === titularId && s.tipo === 'titular')
  return s?.slug || null
}

const getNombrePartido = (nombreOriginal) => {
  const nombres = {
    'Partido Demócrata Cristiano': 'Partido Demócrata Cristiano',
    'Libre': 'Alianza Libre',
    'Unidad': 'Alianza Unidad',
    'Autonomía para Bolivia Súmate': 'Autonomía Para Bolivia Súmate'
  }
  return nombres[nombreOriginal] || nombreOriginal
}

const getSeatFilteredOut = (id) => {
  const seat = allSeats.value.find(s => s.id === id)
  if (!seat) return false
  return seat.filteredOut
}

// ============================================
// COMPUTED - TODOS LOS ASIENTOS (36)
// ============================================
const allSeats = computed(() => {
  const titulares = senadores.value.filter(s => s.tipo === 'titular')
  const titularesOrdenados = [...titulares].sort((a, b) => a.seatNumber - b.seatNumber)
  
  return titularesOrdenados.map((senator, index) => {
    const pos = seatPositionsArco[index] || { x: 400, y: 300 }
    const isDirectiva = esDirectiva(senator.id)
    const suplente = senadores.value.find(s => s.tipo === 'suplente' && s.titularId === senator.id)
    
    if (tipoVisualizacion.value === 'suplentes') {
      if (suplente) {
        return {
          ...suplente,
          id: senator.id,
          seatNumber: senator.seatNumber,
          nombreActual: suplente.name,
          fotoActual: suplente.foto || defaultAvatar,
          slugSuplente: suplente.slug,
          party: suplente.party,
          partyShort: suplente.partyShort,
          partyColor: suplente.partyColor,
          department: suplente.department,
          comite: suplente.comite || null,
          comision: suplente.comision || null,
          cargo: suplente.cargo || null,
          suplenteDe: suplente.suplenteDe || senator.name,
          x: pos.x,
          y: pos.y,
          isEmpty: false,
          esSuplente: true,
          esDirectiva: isDirectiva,
          filteredOut: false,
          tipo: 'suplente',
          titularId: suplente.titularId
        }
      } else {
        return {
          ...senator,
          nombreActual: 'Sin suplente',
          fotoActual: defaultAvatar,
          x: pos.x,
          y: pos.y,
          isEmpty: true,
          partyColor: '#e5e7eb',
          partyShort: 'Sin suplente',
          slugSuplente: null,
          esSuplente: false,
          comite: null,
          comision: null,
          cargo: null,
          esDirectiva: isDirectiva,
          filteredOut: false,
          tipo: 'titular',
          suplenteDe: null
        }
      }
    }
    
    return {
      ...senator,
      nombreActual: senator.name,
      fotoActual: senator.foto,
      x: pos.x,
      y: pos.y,
      isEmpty: false,
      partyColor: senator.partyColor,
      slugSuplente: suplente?.slug || null,
      esSuplente: false,
      comite: senator.comite || null,
      comision: senator.comision || null,
      cargo: senator.cargo || null,
      esDirectiva: isDirectiva,
      filteredOut: false,
      tipo: 'titular',
      suplenteId: suplente?.id || null,
      suplenteDe: null
    }
  })
})

// ============================================
// FILTRO POR PARTIDO + DEPARTAMENTO EXTERNO
// ============================================
const filteredSeats = computed(() => {
  return allSeats.value.map(seat => {
    let filteredOut = false

    // Filtro por partido
    if (filtroPartido.value) {
      const seatParty = seat.party || ''
      if (seatParty !== filtroPartido.value) filteredOut = true
    }

    // Filtro por departamento (externo)
    if (props.filtroDepartamentoExterno) {
      const seatDepto = seat.department || ''
      if (seatDepto !== props.filtroDepartamentoExterno) filteredOut = true
    }

    return { ...seat, filteredOut }
  })
})

// ============================================
// FUNCIONES PARA LA DIRECTIVA (SIEMPRE TITULARES)
// ============================================

/**
 * Posiciones del hemiciclo central (izquierda a derecha).
 * El presidente va en el centro con radio mayor.
 */
const POSICIONES_DIRECTIVA = [
  { x: 500, y: 240 }, // 0 - 2da Vicepresidencia
  { x: 540, y: 240 }, // 1 - 1ra Vicepresidencia
  { x: 580, y: 240 }, // 2 - Presidente
  { x: 620, y: 240 }, // 3 - 1ra Secretaria
  { x: 660, y: 240 }, // 4 - 2da Secretaria
  { x: 700, y: 240 }  // 5 - 3ra Secretaria
]

/**
 * Asientos del centro. Orden pensado para que el presidente quede al medio:
 *   [segunda vice, primera vice, presidente, primera secretaria, segunda, tercera]
 *
 * Si el API aún no respondió, se usa el fallback estático con los mismos IDs
 * para que el componente se vea igual que antes.
 */
const asientosDirectiva = computed(() => {
  const d = directiva.value || {}
  const presidente = d.presidente
  const vices = (d.vicepresidencias || []).filter((m) => m && m.id)
  const secs = (d.secretarias || []).filter((m) => m && m.id)

  // Orden: [vice2, vice1, presidente, sec1, sec2, sec3]
  const ordenados = [
    vices[1] || null,
    vices[0] || null,
    presidente && presidente.id ? presidente : null,
    secs[0] || null,
    secs[1] || null,
    secs[2] || null
  ]

  const hayDatos = ordenados.some((m) => m && m.id)

  if (!hayDatos) {
    // Fallback: mismas posiciones con los IDs históricos
    return DIRECTIVA_IDS_FALLBACK.map((id, i) => {
      const titular = senadores.value.find((s) => s.id === id && s.tipo === 'titular')
      return {
        id,
        seatNumber: titular?.seatNumber ?? id,
        x: POSICIONES_DIRECTIVA[i]?.x ?? 580,
        y: POSICIONES_DIRECTIVA[i]?.y ?? 240,
        esPresidente: i === 2
      }
    })
  }

  return ordenados
    .map((miembro, i) => {
      if (!miembro || !miembro.id) return null
      const titular = senadores.value.find((s) => s.id === miembro.id && s.tipo === 'titular')
      return {
        id: miembro.id,
        seatNumber: miembro.seatNumber ?? titular?.seatNumber ?? miembro.id,
        x: POSICIONES_DIRECTIVA[i]?.x ?? 580,
        y: POSICIONES_DIRECTIVA[i]?.y ?? 240,
        esPresidente: i === 2
      }
    })
    .filter(Boolean)
})

const getColorDirectiva = (id) => {
  const seat = allSeats.value.find(s => s.id === id)
  if (seat && seat.filteredOut) {
    return '#e5e7eb'
  }
  // Prioridad: dato del backend > dato del arco local
  const miembro = getMiembroDirectiva(id)
  if (miembro?.partyColor) return miembro.partyColor

  const titular = senadores.value.find(s => s.id === id && s.tipo === 'titular')
  return titular?.partyColor || '#cccccc'
}

const getSeatDirectiva = (id) => {  const titular = senadores.value.find(s => s.id === id && s.tipo === 'titular')
  const miembro = getMiembroDirectiva(id)

  // Si el backend tiene a esta persona en la directiva, mandan sus datos.
  // Si no (o si aún no cargó), se usa el senador local.
  const base = miembro || titular
  if (!base) return null

  const seat = allSeats.value.find(s => s.id === id)
  const isFilteredOut = seat?.filteredOut || false
  const suplente = senadores.value.find(s => s.tipo === 'suplente' && s.titularId === id)

  return {
    ...base,
    nombreActual: base.name,
    fotoActual: getFotoUrl(base.foto),
    isEmpty: false,
    comite: base.comite || null,
    comision: base.comision || null,
    cargo: base.cargo || null,
    suplente: suplente?.name || null,
    suplenteId: suplente?.id || null,
    esDirectiva: true,
    esSuplente: false,
    filteredOut: isFilteredOut,
    tipo: 'titular'
  }
}

// ============================================
// PARTIDOS (para la leyenda)
// ============================================
const partidosOrdenados = computed(() => {
  const conteo = {}
  let baseSenadores
  
  if (tipoVisualizacion.value === 'suplentes') {
    baseSenadores = senadores.value.filter(s => s.tipo === 'suplente')
  } else {
    baseSenadores = senadores.value.filter(s => s.tipo === 'titular')
  }
  
  baseSenadores.forEach(s => {
    conteo[s.party] = (conteo[s.party] || 0) + 1
  })
  
  const colores = {
    'Partido Demócrata Cristiano': '#2E7078',
    'Libre': '#DB3737',
    'Unidad': '#EFCD04',
    'Autonomía para Bolivia Súmate': '#611789'
  }
  
  const nombres = {
    'Partido Demócrata Cristiano': 'Partido Demócrata Cristiano',
    'Libre': 'Alianza Libre',
    'Unidad': 'Alianza Unidad',
    'Autonomía para Bolivia Súmate': 'Autonomía Para Bolivia Súmate'
  }
  
  const orden = [
    'Partido Demócrata Cristiano',
    'Libre',
    'Unidad',
    'Autonomía para Bolivia Súmate'
  ]
  
  let partidosArray = Object.entries(conteo).map(([nombre, cantidad]) => ({
    nombre: nombres[nombre] || nombre,
    nombreOriginal: nombre,
    cantidad,
    color: colores[nombre] || '#000000',
    ordenIndex: orden.indexOf(nombre) === -1 ? 999 : orden.indexOf(nombre)
  }))
  
  partidosArray.sort((a, b) => a.ordenIndex - b.ordenIndex)
  return partidosArray
})

// ============================================
// MÉTODOS
// ============================================
const setTipoVisualizacion = (tipo) => {
  tipoVisualizacion.value = tipo
  filtroPartido.value = null
  guardarEstado()
}

const toggleFiltro = (nombrePartido) => {
  if (filtroPartido.value === nombrePartido) {
    filtroPartido.value = null
  } else {
    filtroPartido.value = nombrePartido
  }
  guardarEstado()
}

const handleMouseEnter = (seat, event) => {
  if (seat && !seat.filteredOut) {
    hoveredSeat.value = seat
    updateTooltipPosition(event)
  }
}

const handleMouseLeave = () => {
  hoveredSeat.value = null
}

const updateTooltipPosition = (event) => {
  if (event && event.clientX && event.clientY) {
    const isMobile = window.innerWidth < 768
    const mouseX = event.clientX
    const windowWidth = window.innerWidth
    const tooltipWidth = isMobile ? 300 : 400
    
    if (mouseX + tooltipWidth > windowWidth - 120) {
      tooltipSide.value = 'left'
    } else {
      tooltipSide.value = 'right'
    }
    
    const offsetX = isMobile ? 0 : (tooltipSide.value === 'left' ? -tooltipWidth + 350 : 25)
    const offsetY = isMobile ? -80 : -80
    
    tooltipPosition.value = {
      x: event.clientX + offsetX,
      y: event.clientY + offsetY
    }
  }
}

// 🔥 `fromDirectiva` indica si el click viene del centro (true) o del arco (false)
const goToSenator = (id, fromDirectiva = false) => {
  const seat = allSeats.value.find(s => s.id === id)
  if (!seat) return
  if (seat.isEmpty) return
  if (seat.filteredOut) return
  
  guardarEstado()
  isNavigating.value = true
  hoveredSeat.value = null
  
  // ==========================================
  // CENTRO (DIRECTIVA): SIEMPRE NAVEGA AL TITULAR
  // ==========================================
  if (fromDirectiva) {
    // Prioridad 1: slug que venga del endpoint de directiva
    const miembro = getMiembroDirectiva(id)
    if (miembro && typeof miembro.slug === 'string' && miembro.slug) {
      router.push(`/senador/${miembro.slug}`)
      return
    }

    // Prioridad 2: el titular del pleno (siempre tiene slug)
    const titular = senadores.value.find(s => s.id === id && s.tipo === 'titular')
    if (titular && titular.slug) {
      router.push(`/senador/${titular.slug}`)
      return
    }

    // Prioridad 3: generar el slug desde el nombre (misma regla que el backend)
    const nombre = titular?.name || miembro?.name
    if (nombre) {
      const slugGenerado = nombre
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/ñ/g, 'n')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
      if (slugGenerado) {
        router.push(`/senador/${slugGenerado}`)
        return
      }
    }

    console.warn('⚠️ [DescubraSenado] No se pudo resolver el slug del senador id:', id)
    isNavigating.value = false
    return
  }
  
  // ==========================================
  // ARCO - MODO SUPLENTES
  // ==========================================
  if (tipoVisualizacion.value === 'suplentes') {
    if (seat.tipo === 'suplente' && seat.slugSuplente) {
      router.push(`/senador/suplente/${seat.slugSuplente}`)
      return
    }
    return
  }
  
  // ==========================================
  // ARCO - MODO TITULARES
  // ==========================================
  if (seat.tipo === 'titular' && seat.slug) {
    router.push(`/senador/${seat.slug}`)
  }
}

// ============================================
// TOOLTIP STYLE
// ============================================
const tooltipStyle = computed(() => {
  if (!process.client) return {}
  const isMobile = window.innerWidth < 768
  const transform = isMobile 
    ? 'translate(-50%, -100%)' 
    : (tooltipSide.value === 'left' ? 'translate(-100%, -50%)' : 'translate(0, -50%)')
  
  return {
    position: 'fixed',
    left: tooltipPosition.value.x + 'px',
    top: tooltipPosition.value.y + 'px',
    transform: transform,
    backgroundColor: 'white',
    borderRadius: '0.7em',
    padding: '1.15em',
    boxShadow: '0 0.5em 1.8em rgba(0, 0, 0, 0.25)',
    border: '0.15em solid ' + (hoveredSeat.value?.partyColor || '#ccc'),
    pointerEvents: 'none',
    zIndex: 9999,
    maxWidth: isMobile ? '92vw' : '28em',
    minWidth: isMobile ? '16em' : '20em',
    animation: 'fadeIn 0.15s ease'
  }
})

// ============================================
// WATCHERS: EMITIR CAMBIOS AL PADRE
// ============================================
watch(filtroPartido, (nuevo) => {
  emit('update:filtroPartido', nuevo)
})

watch(filteredSeats, (nuevos) => {
  const visibles = nuevos.filter(s => !s.filteredOut && !s.isEmpty)
  
  const porPartido = {}
  visibles.forEach(s => {
    const p = s.party || 'Sin partido'
    porPartido[p] = (porPartido[p] || 0) + 1
  })

  const porDepartamento = {}
  visibles.forEach(s => {
    const d = s.department || 'Sin departamento'
    porDepartamento[d] = (porDepartamento[d] || 0) + 1
  })

  emit('update:stats', {
    totalVisibles: visibles.length,
    totalGeneral: allSeats.value.filter(s => !s.isEmpty).length,
    porPartido,
    porDepartamento,
    tipoVisualizacion: tipoVisualizacion.value
  })
}, { immediate: true, deep: true })

// ============================================
// MONTAJE
// ============================================
onMounted(async () => {
  // Pleno (titulares, suplentes) y directiva vienen del backend.
  // Se usa allSettled para que un fallo en una carga no aborte la otra
  // ni propague un error no capturado (que rompería el render).
  try {
    await Promise.allSettled([cargarPleno(), cargarDirectiva()])
  } catch (err) {
    console.warn('⚠️ [DescubraSenado] Error al cargar datos iniciales:', err)
  }
  restaurarEstado()
})
</script>

<style scoped>
.senate-chamber {
  width: 100%;
  background: rgba(255,255,255,0.3);
  border-radius: 12px;
  overflow: hidden;
}

.background-container {
  background: rgba(255,255,255,0.2);
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* ========================================== */
/* BOTONES (SIN Z-INDEX)                      */
/* ========================================== */
.botones-padre {
  display: flex;
  align-items: center;
  gap: 1em;
  flex-wrap: wrap;
  justify-content: center;
}

.toggle-container {
  display: inline-flex;
  border-radius: 0.375rem;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  overflow: hidden;
  border: 1px solid #9ca3af;
}

.toggle-btn {
  padding: 0.5rem 1rem;
  font-size: clamp(0.875rem, 1.6vw, 1rem);
  font-weight: 500;
  transition: all 0.2s ease-in-out;
  cursor: pointer;
  background-color: #f3f4f6;
  color: #374151;
  border: none;
}

.toggle-btn:hover:not(.toggle-btn-active) {
  background-color: #e5e7eb;
  color: #111827;
}

.toggle-btn-left {
  border-right: 1px solid #9ca3af;
}

.toggle-btn-active {
  background-color: #611717 !important;
  color: white !important;
  cursor: default;
}

.filtro-activo {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  background: #f0f0f0;
  padding: 0.3em 0.8em;
  border-radius: 2em;
  font-size: 0.8em;
  border: 1px solid #ddd;
}

.filtro-label {
  color: #666;
  font-weight: 500;
}

.filtro-nombre {
  font-weight: 700;
  color: #611717;
}

.filtro-count {
  color: #888;
  font-size: 0.85em;
}

.filtro-cerrar {
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  font-size: 1.2em;
  padding: 0 0.2em;
  line-height: 1;
}

.filtro-cerrar:hover {
  color: #333;
}

/* ========================================== */
/* HEMICICLO (SIN MARGEN NEGATIVO)            */
/* ========================================== */
.hemicycle-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin: 0; /* 🔥 Ya no invade hacia arriba */
}

.hemicycle-container {
  width: 60%; 
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.hemicycle-svg {
  width: 100%;
  height: auto;
  display: block;
  aspect-ratio: 700 / 400;
}

@media (max-width: 1023px) {
  .hemicycle-container {
    width: 100%;
  }
  
  .hemicycle-svg {
    width: 100%;
  }
}

.senator-circle {
  transition: all 0.2s ease;
  cursor: pointer;
}

.senator-circle:hover {
  stroke-width: 3;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
}

.senator-circle.suplente {
  stroke-dasharray: 4 4;
}

.senator-circle.empty-seat {
  cursor: default !important;
  opacity: 0.5;
}

.senator-circle.empty-seat:hover {
  stroke-width: 2;
  filter: none;
}

.senator-circle.filtered-out {
  opacity: 0.2 !important;
  cursor: default !important;
}

.senator-circle.filtered-out:hover {
  stroke-width: 2;
  filter: none;
}

.seat-number {
  pointer-events: none;
  user-select: none;
  font-size: 14px;
  font-weight: 700;
}

.seat-number.text-muted {
  opacity: 0.3;
}

/* ========================================== */
/* TOOLTIP                                    */
/* ========================================== */
.tooltip-padre {
  font-size: 1.15vw;
  font-family: system-ui, -apple-system, sans-serif;
  line-height: 1.5;
}

.tooltip-padre .tooltip-header {
  display: flex;
  align-items: center;
  gap: 0.8em;
  margin-bottom: 0.7em;
  padding-bottom: 0.7em;
  border-bottom: 0.1em solid #e5e7eb;
}

.tooltip-padre .foto-senador {
  width: 4em;
  height: 4em;
  border-radius: 50%;
  object-fit: cover;
  border: 0.15em solid #e5e7eb;
}

.tooltip-padre .senator-info {
  flex: 1;
  min-width: 0;
}

.tooltip-padre .nombre-senador {
  font-size: 1em;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.15em 0;
  line-height: 1.3;
}

.tooltip-padre .party-badge {
  font-size: 0.7em;
  font-weight: 600;
  padding: 0.15em 0.6em;
  border-radius: 0.25em;
  display: inline-block;
}

.tooltip-padre .suplente-de,
.tooltip-padre .sin-suplente {
  font-size: 0.65em;
  color: #6b7280;
  margin-top: 0.2em;
}

.tooltip-padre .tooltip-body {
  display: flex;
  flex-direction: column;
  gap: 0.4em;
}

.tooltip-padre .info-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.8em;
  align-items: baseline;
  gap: 0.5em;
}

.tooltip-padre .label {
  color: #6b7280;
  font-weight: 500;
  flex-shrink: 0;
}

.tooltip-padre .value {
  font-weight: 600;
  color: #1f2937;
  text-align: right;
  font-size: 0.9em;
}

.tooltip-padre .cargo-value {
  color: #611717;
  font-weight: 700;
  font-size: 0.9em;
}

.tooltip-padre .link-value {
  color: #611717;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  text-align: right;
  font-size: 0.9em;
}

.tooltip-padre .link-value:hover {
  text-decoration: underline;
}

.tooltip-padre .hint {
  color: #3b82f6;
  font-style: italic;
  font-size: 0.7em;
  margin-top: 0.4em;
  text-align: center;
  border-top: 0.05em dashed #e5e7eb;
  padding-top: 0.4em;
}

/* ========================================== */
/* LEYENDA                                    */
/* ========================================== */
.leyenda-padre {
  font-size: 2vw;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1em 1.5em;
  padding: 0.8em 0.8em;
  margin-top: 0.8em;
}

.leyenda-padre .legend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15em;
  min-width: 5em;
  cursor: pointer;
  padding: 0.3em 0.5em;
  border-radius: 0.5em;
  transition: all 0.3s ease;
  user-select: none;
}

.leyenda-padre .legend-item:hover {
  background-color: rgba(0,0,0,0.05);
  transform: scale(1.05);
}

.leyenda-padre .legend-item.active {
  background-color: rgba(0,0,0,0.08);
  box-shadow: 0 0 0 0.12em currentColor;
}

.leyenda-padre .legend-number {
  font-size: 1.2em;
  font-weight: 700;
  line-height: 1;
  color: #000000;
  transition: color 0.3s ease;
}

.leyenda-padre .legend-color {
  width: 1.4em;
  height: 1.4em;
  border-radius: 50%;
  border: 0.1em solid white;
  box-shadow: 0 0.1em 0.2em rgba(0,0,0,0.15);
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.leyenda-padre .legend-item.active .legend-color {
  transform: scale(1.1);
  box-shadow: 0 0 0 0.15em currentColor, 0 0.1em 0.4em rgba(0,0,0,0.25);
}

.leyenda-padre .legend-text {
  font-weight: 500;
  color: #333;
  text-align: center;
  line-height: 1.2;
  max-width: 6em;
  transition: color 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(0.95);
  }
}
</style>
