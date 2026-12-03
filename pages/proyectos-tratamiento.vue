<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="w-[95%] max-w-[1600px] xl:max-w-[1800px] 2xl:max-w-[95%] mx-auto">

      <!-- Botón volver -->
      <div class="mb-6">
        <button type="button" class="inline-flex items-center gap-2 text-[#611717] hover:text-[#3a060d] transition-colors text-sm font-medium" @click="volver">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          {{ textoVolver }}
        </button>
      </div>

      <!-- Encabezado -->
      <div class="mb-6">
        <div class="inline-block bg-[#611717] text-white text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wider">Legislación</div>
        <h1 class="text-2xl md:text-3xl font-bold text-[#611717]">Proyectos de Ley en Tratamiento</h1>
      </div>

      <!-- Buscador -->
      <div class="bg-white rounded-xl shadow-md border border-gray-100 p-5 mb-6">
        <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg class="w-5 h-5 text-[#611717]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input v-model="filters.search" @input="onSearchInput" type="text" placeholder="Buscar por código, descripción..." class="w-full pl-12 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#611717] focus:border-transparent focus:bg-white transition-all duration-200" />
            <button v-if="filters.search" @click="limpiarBusqueda" class="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#611717] transition-colors" title="Limpiar búsqueda">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <!-- 🔥 Filtro por PROYECTISTA (autocompletado con datalist) -->
        <div class="relative flex-1 mt-3">
          <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-[#611717]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <input
            v-model="filters.proyectista"
            @input="onProyectistaInput"
            list="lista-proyectistas"
            type="text"
            placeholder="Filtrar por proyectista..."
            class="w-full pl-12 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#611717] focus:border-transparent focus:bg-white transition-all duration-200"
          />
          <datalist id="lista-proyectistas">
            <option v-for="p in listaProyectistas" :key="p" :value="p" />
          </datalist>
          <button
            v-if="filters.proyectista"
            @click="limpiarProyectista"
            class="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#611717] transition-colors"
            title="Limpiar filtro de proyectista"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

            <!-- Botones de gestión legislativa -->
      <GestionSelector @cambio="cargarDocumentos" />

<!-- Contador -->
      <div v-if="!loading && !error" class="mb-4 text-sm text-gray-500">
        Mostrando <strong class="text-[#611717]">{{ documentos.length }}</strong> de <strong class="text-[#611717]">{{ total }}</strong> proyectos
        <span v-if="filters.search"> para "<strong>{{ filters.search }}</strong>"</span>
        <span v-if="filters.proyectista"> · proyectista: "<strong>{{ filters.proyectista }}</strong>"</span>
        <span class="ml-2 text-xs text-gray-400">· Orden: {{ ordenDescendente ? 'más reciente primero' : 'más antiguo primero' }}</span>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="bg-white rounded-lg shadow-sm py-16 text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#611717] mx-auto"></div>
        <p class="mt-4 text-gray-600 text-sm">Cargando proyectos de ley...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p class="text-red-700 font-medium text-sm">{{ error }}</p>
        <button @click="cargarDocumentos" class="mt-3 px-4 py-2 bg-[#611717] text-white rounded-lg hover:bg-[#3a060d] text-sm">Reintentar</button>
      </div>

      <!-- Sin resultados -->
      <div v-else-if="documentos.length === 0" class="bg-white rounded-lg shadow-sm py-16 text-center">
        <div class="text-5xl mb-3">📥</div>
        <h3 class="text-lg font-medium text-gray-800 mb-1">No hay proyectos de ley</h3>
        <p class="text-gray-500 text-sm">{{ filters.search || filters.proyectista ? 'Prueba con otros términos de búsqueda.' : 'Aún no hay proyectos registrados.' }}</p>
      </div>

      <!-- Tabla -->
      <div v-else class="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-[#611717] text-white">
              <tr>
                <!-- 🔥 BOTÓN Nº PARA INVERTIR EL ORDEN GLOBAL -->
                <th 
                  @click="toggleOrden"
                  class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap cursor-pointer select-none hover:bg-[#7a1f1f] transition-colors group w-16"
                  title="Click para invertir el orden"
                >
                  <span class="inline-flex items-center gap-1">
                    Nº
                    <span class="text-[10px] opacity-80 group-hover:opacity-100">
                      {{ ordenDescendente ? '▼' : '▲' }}
                    </span>
                  </span>
                </th>
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap w-24">Código</th>
                <!-- 🔥 Descripción: la más ancha de la tabla -->
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider min-w-[480px]">Descripción</th>
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap min-w-[180px]">Proyectista</th>
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider min-w-[200px]">Comisión I Remitida</th>
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap w-32">Fecha Remisión Com. I</th>
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider min-w-[200px]">Comisión II</th>
                <th class="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap w-32">Fecha Remisión Com. II</th>
                <th class="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wider whitespace-nowrap w-36">Adjunto</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="(doc, index) in documentos" :key="doc._id" class="hover:bg-[#fbf8f1] transition-colors">
                <!-- Nº: Numeración Global Dinámica -->
                <td class="px-4 py-4 whitespace-nowrap align-top">
                  <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#fbf8f1] text-[#611717] font-bold text-xs border border-[#e3d194]">
                    {{ numeroSecuencial(index) }}
                  </span>
                </td>
                <!-- Código -->
                <td class="px-4 py-4 whitespace-nowrap align-top">
                  <span class="inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-full bg-[#fbf8f1] text-[#611717] font-bold text-xs border border-[#e3d194] uppercase">{{ doc.numero ?? '—' }}</span>
                </td>
                <!-- 🔥 Descripción (asunto) - La más ancha de la tabla -->
                <td class="px-4 py-4 text-gray-700 min-w-[480px] align-top">
                  <div class="line-clamp-5 text-justify text-xs leading-relaxed uppercase" :title="doc.asunto">{{ doc.asunto }}</div>
                </td>
                <!-- Proyectista (peticionario) - Cada uno en su línea con guion -->
                <td class="px-4 py-4 text-gray-700 text-xs uppercase align-top min-w-[180px]">
                  <div class="flex flex-col gap-1.5">
                    <span v-for="(nombre, i) in formatearProyectista(doc.peticionario)" :key="i" class="flex items-start gap-1.5">
                      <span class="shrink-0 leading-tight">-</span>
                      <span class="leading-tight">{{ nombre }}</span>
                    </span>
                  </div>
                </td>
                <!-- Comisión I Remitida -->
                <td class="px-4 py-4 text-gray-700 text-xs uppercase align-top min-w-[200px]">
                  <div v-if="separarComisiones(doc.comisionI).length > 0">
                    <div v-for="(comision, i) in separarComisiones(doc.comisionI)" :key="i" class="mb-1 last:mb-0 flex items-start gap-1.5">
                      <span class="shrink-0 leading-tight">-</span>
                      <span class="leading-tight">{{ comision }}</span>
                    </div>
                  </div>
                  <div v-else>—</div>
                </td>
                <!-- Fecha Remisión Comisión I -->
                <td class="px-4 py-4 text-gray-700 text-xs uppercase align-top whitespace-nowrap">
                  {{ formatearFecha(doc.fechaRemisionComisionI) }}
                </td>
                <!-- Comisión II -->
                <td class="px-4 py-4 text-gray-700 text-xs uppercase align-top min-w-[200px]">
                  <div v-if="separarComisiones(doc.comisionII).length > 0">
                    <div v-for="(comision, i) in separarComisiones(doc.comisionII)" :key="i" class="mb-1 last:mb-0 flex items-start gap-1.5">
                      <span class="shrink-0 leading-tight">-</span>
                      <span class="leading-tight">{{ comision }}</span>
                    </div>
                  </div>
                  <div v-else>—</div>
                </td>
                <!-- Fecha Remisión Comisión II -->
                <td class="px-4 py-4 text-gray-700 text-xs uppercase align-top whitespace-nowrap">
                  {{ formatearFecha(doc.fechaRemisionComisionII) }}
                </td>
                <!-- Adjunto (archivo) -->
                <td class="px-4 py-4 text-center whitespace-nowrap align-top">
                  <a v-if="doc.archivo && doc.archivo.url" :href="doc.archivo.url" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 border-2 border-[#611717] text-[#611717] hover:bg-[#611717] hover:text-white rounded-lg text-xs font-semibold transition-all duration-200 uppercase whitespace-nowrap" title="Ver PDF">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Ver PDF
                  </a>
                  <span v-else class="text-gray-300 text-xs uppercase">Sin archivo</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginación -->
        <div v-if="totalPages > 1" class="px-6 py-5 border-t border-gray-100 flex flex-wrap justify-between items-center gap-4 bg-[#fbf8f1]">
          <div class="text-xs text-gray-600">
            Mostrando registros del <strong class="text-[#611717]">{{ (page - 1) * itemsPorPagina + 1 }}</strong> al <strong class="text-[#611717]">{{ Math.min(page * itemsPorPagina, total) }}</strong> de un total de <strong class="text-[#611717]">{{ total }}</strong> registros
          </div>
          <div class="flex items-center gap-1">
            <button @click="prevPage" :disabled="page === 1" class="p-2 rounded-md text-[#611717] hover:bg-[#e3d194] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button v-for="p in paginasVisibles" :key="p" @click="irAPagina(p)" class="w-9 h-9 rounded-full text-xs font-semibold transition-colors" :class="page === p ? 'bg-[#611717] text-white shadow-md' : 'hover:bg-[#e3d194] text-[#611717]'">{{ p }}</button>
            <span v-if="totalPages > 5 && page < totalPages - 2" class="px-1 text-[#611717]">...</span>
            <button @click="nextPage" :disabled="page === totalPages" class="p-2 rounded-md text-[#611717] hover:bg-[#e3d194] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useVolver } from '~/composables/useVolver'

const { volver, textoVolver } = useVolver()

import { ref, computed, onMounted } from 'vue'
import { useGestionStore } from '~/stores/gestion'

useHead({
  title: 'Proyectos de Ley en Tratamiento | Senado de Bolivia',
  meta: [{ name: 'description', content: 'Listado de proyectos de ley en tratamiento originados en la Cámara de Senadores.' }]
})

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiUrl || 'https://demoback.senado.gob.bo/api'

// Ruta actual: permite leer ?proyectista= para llegar ya filtrado
const route = useRoute()

// Tipo de documento de esta página (usado en las llamadas al API)
const TIPO_DOCUMENTO = 'proyecto-ley-tratamiento-senado'

// Gestion legislativa activa (persistida)
const gestionStore = useGestionStore()

const documentos = ref([])
const loading = ref(false)
const error = ref(null)
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)
const itemsPorPagina = 10
const filters = ref({ search: '', proyectista: '' })
let searchTimeout = null
let proyectistaTimeout = null

// 🔥 Lista de proyectistas únicos para el autocompletado
const listaProyectistas = ref([])

// 🔥 Estado del ordenamiento (true = descendente / false = ascendente)
const ordenDescendente = ref(true)

const paginasVisibles = computed(() => {
  const paginas = []
  const rango = 2
  for (let i = 1; i <= totalPages.value; i++) {
    if (i === 1 || i === totalPages.value || (i >= page.value - rango && i <= page.value + rango)) { paginas.push(i) }
  }
  return paginas
})

// 🔥 Función procesadora Avanzada para Nombres
const formatearProyectista = (peticionario) => {
  if (!peticionario) return ['—']
  
  // 1. Unir si viene como Array
  let texto = Array.isArray(peticionario) ? peticionario.join(' ') : peticionario

  // 2. Agregar un delimitador (|) justo antes de "Sen.", "Senador", "Ex. Sen.", etc.
  // Esto separa los nombres aunque vengan pegados y sin comas en el texto.
  let textoFormateado = texto.replace(/(Ex\.?\s*Sen\.?|Ex\s*Senador|Sen\.?|Senador|Senadora)(?=\s[A-ZÁÉÍÓÚÑ])/gi, '|$1')

  // 3. Separar por el delimitador (|) o por comas
  return textoFormateado
    .split(/[|,]/) // Separar por el pipe o por comas
    .map(nombre => {
      // 4. Limpiar el nombre quitando los prefijos "Sen.", "Ex. Sen.", etc.
      let limpio = nombre.replace(/^(Ex\.?\s*Sen\.?|Ex\s*Senador|Sen\.?|Senador|Senadora)\s+/gi, '')
      return limpio.trim()
    })
    .filter(nombre => nombre.length > 0) // Quitar vacíos
}

// 🔥 Fecha en columnas estrechas: dd/mm arriba y el año completo abajo
const formatearFechaCorta = (fecha) => {
  if (!fecha) return { dia: '—', anio: '' }
  try {
    const d = new Date(fecha)
    if (isNaN(d.getTime())) return { dia: '—', anio: '' }
    const dia = d.toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', timeZone: 'UTC' })
    const anio = d.toLocaleDateString('es-BO', { year: 'numeric', timeZone: 'UTC' })
    return { dia, anio }
  } catch { return { dia: '—', anio: '' } }
}

const formatearFecha = (fecha) => {
  if (!fecha) return '—'
  try {
    const d = new Date(fecha)
    if (isNaN(d.getTime())) return '—'
    return d.toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
  } catch { return '—' }
}

// 🔥 Convierte comisionI / comisionII en una lista limpia separada por guiones
const separarComisiones = (dato) => {
  if (!dato) return []

  let lista = []

  if (Array.isArray(dato)) {
    lista = dato.map(String)
  } else {
    lista = [String(dato)]
  }

  // Unimos todo y separamos por comas (algunos registros traen varias
  // comisiones dentro de un mismo elemento en vez de en el array)
  return lista
    .join(',')
    .split(',')
    .map((c) => c.trim())
    .filter((c) => c.length > 0)
}

// 🔥 Numeración secuencial GLOBAL basada en el orden actual
const numeroSecuencial = (index) => {
  if (ordenDescendente.value) {
    return total.value - ((page.value - 1) * itemsPorPagina) - index
  }
  return (page.value - 1) * itemsPorPagina + index + 1
}

const cargarDocumentos = async () => {
  loading.value = true
  error.value = null
  try {
    const params = new URLSearchParams()
    params.append('page', String(page.value))
    params.append('limit', String(itemsPorPagina))
    if (filters.value.search) params.append('search', filters.value.search)
    if (filters.value.proyectista) params.append('proyectista', filters.value.proyectista)
    
    // 🔥 Enviamos el orden dinámico al backend
    params.append('order', ordenDescendente.value ? 'desc' : 'asc')
    if (gestionStore.filtro.creadoDesde) params.append('creadoDesde', gestionStore.filtro.creadoDesde)
    if (gestionStore.filtro.creadoHasta) params.append('creadoHasta', gestionStore.filtro.creadoHasta)

    const url = `${API_BASE_URL}/legislativos/proyecto-ley-tratamiento-senado?${params.toString()}`
    const response = await fetch(url)
    const result = await response.json()

    if (!response.ok || !result.success) throw new Error(result.message || 'Error al cargar')

    documentos.value = result.data?.documentos || []
    total.value = result.data?.total || 0
    totalPages.value = result.data?.pages || 1
  } catch (err) {
    error.value = err.message
    documentos.value = []
  } finally {
    loading.value = false
  }
}

// 🔥 ACCIÓN DEL BOTÓN Nº: Invierte el orden, vuelve a la página 1 y recarga
const toggleOrden = () => {
  if (loading.value) return
  ordenDescendente.value = !ordenDescendente.value
  page.value = 1
  cargarDocumentos()
  if (process.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const onSearchInput = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { page.value = 1; cargarDocumentos() }, 500)
}

const limpiarBusqueda = () => { filters.value.search = ''; page.value = 1; cargarDocumentos() }

// ==========================================
// 🔥 FILTRO POR PROYECTISTA
// ==========================================

/** Carga los proyectistas únicos del tipo para el autocompletado. */
const cargarProyectistas = async () => {
  try {
    const r = await fetch(
      `${API_BASE_URL}/legislativos/${TIPO_DOCUMENTO}/peticionarios`
    )
    if (!r.ok) return
    const json = await r.json()
    listaProyectistas.value = Array.isArray(json.data) ? json.data : []
  } catch (e) {
    // Sin autocompletado el filtro sigue funcionando escribiendo el nombre
    console.warn('No se pudieron cargar los proyectistas', e)
  }
}

const onProyectistaInput = () => {
  if (proyectistaTimeout) clearTimeout(proyectistaTimeout)
  proyectistaTimeout = setTimeout(() => { page.value = 1; cargarDocumentos() }, 400)
}

const limpiarProyectista = () => {
  filters.value.proyectista = ''
  page.value = 1
  cargarDocumentos()
}

const irAPagina = (p) => {
  if (p >= 1 && p <= totalPages.value) { 
    page.value = p
    cargarDocumentos()
    if (process.client) window.scrollTo({ top: 0, behavior: 'smooth' }) 
  }
}

const prevPage = () => { if (page.value > 1) irAPagina(page.value - 1) }
const nextPage = () => { if (page.value < totalPages.value) irAPagina(page.value + 1) }

onMounted(() => {
  // Re-lee la gestion guardada (en SSR el store nace sin localStorage)
  gestionStore.sincronizarDesdeStorage()

  // IMPORTANTE: el filtro por proyectista se lee de la URL ANTES de la
  // primera carga. Si se llamara primero a cargarDocumentos(), se pedirían
  // todos los documentos sin filtrar y la página mostraría todo.
  const proyectistaUrl = route.query.proyectista
  if (proyectistaUrl && typeof proyectistaUrl === 'string' && proyectistaUrl.trim()) {
    filters.value.proyectista = proyectistaUrl.trim()
  }

  cargarDocumentos()
  cargarProyectistas()
})
</script>

<style scoped>
/* 🔥 Aumentado a 5 líneas para mostrar más descripción */
.line-clamp-5 {
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>