<!-- pages/brigadas.vue -->
<!--
  BRIGADAS POR DEPARTAMENTO

  Vista inicial: 9 tarjetas, una por departamento.
  Al hacer clic: se muestran los 8 senadores de ese departamento.

  ORDEN INTERNO
    Primero los 4 titulares y después los 4 suplentes, pero SIN ninguna
    marca que los distinga: se presentan como un grupo único de 8.

  DATOS
    Vienen de `usePlenoCamaral`, igual que representacion-politica y los
    perfiles. Así los cambios del CMS se reflejan aquí.
-->
<template>
  <div class="min-h-screen bg-gray-50">
    <!-- ========================================== -->
    <!-- HERO                                       -->
    <!-- ========================================== -->
    <div class="mb-12 text-center pt-10">
      <h1 class="text-[4vw] font-bold text-senado-primary leading-tight flex flex-col items-center text-center">
        Brigadas
        <div class="w-[12vw] h-1 bg-senado-gold-dark mt-[.5vw] rounded-full"></div>
      </h1>
    </div>

    <!-- ========================================== -->
    <!-- CONTENIDO                                  -->
    <!-- ========================================== -->
    <main class="container mx-auto px-4 max-w-6xl">

      <!-- Botón "Ver todos" cuando hay departamento seleccionado -->
      <div v-if="departamentoSeleccionado" class="mb-6 flex items-center justify-between flex-wrap gap-3">
        <button
          @click="departamentoSeleccionado = null"
          class="inline-flex items-center gap-2 text-[#611717] hover:text-[#3a060d] font-semibold text-sm md:text-base transition-colors"
        >
          <Icon name="mdi:arrow-left" class="text-lg" />
          Ver todos los departamentos
        </button>
        <span class="text-sm text-gray-500">
          Mostrando: <strong class="text-[#611717]">{{ departamentoSeleccionado.nombre }}</strong>
        </span>
      </div>

      <!-- ========================================== -->
      <!-- CARGANDO                                   -->
      <!-- ========================================== -->
      <div v-if="cargando" class="flex flex-col items-center justify-center py-16">
        <div class="w-10 h-10 border-4 border-[#611717] border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-4 text-gray-500 text-sm">Cargando brigadas...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p class="text-red-700 font-medium text-sm">{{ error }}</p>
        <button @click="reintentar" class="mt-3 px-4 py-2 bg-[#611717] text-white rounded-lg hover:bg-[#3a060d] text-sm">
          Reintentar
        </button>
      </div>

      <!-- ========================================== -->
      <!-- TARJETAS DE DEPARTAMENTOS                  -->
      <!-- Compactas: 5 en la primera fila, 4 abajo   -->
      <!-- Se ocultan cuando hay un departamento      -->
      <!-- seleccionado: el botón "Ver todos" vuelve  -->
      <!-- a mostrarlas.                              -->
      <!-- ========================================== -->
      <div
        v-else-if="!departamentoSeleccionado"
        class="grid grid-cols-3 sm:grid-cols-5 gap-2.5 md:gap-3 mb-8"
      >
        <button
          v-for="dep in departamentosConConteo"
          :key="dep.nombre"
          @click="toggleDepartamento(dep)"
          class="group relative bg-white rounded-xl border-2 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden text-center cursor-pointer flex flex-col"
          :class="[
            departamentoSeleccionado?.nombre === dep.nombre
              ? 'border-[#611717] shadow-lg scale-[1.03]'
              : 'border-gray-100 hover:border-gray-300 hover:-translate-y-0.5'
          ]"
        >
          <!-- Barra superior -->
          <div class="absolute top-0 left-0 right-0 h-1 bg-senado-primary"></div>

          <div class="px-2 py-3 flex-1 flex flex-col items-center justify-center">
            <h3 class="font-bold text-[#611717] text-xs md:text-sm leading-tight text-center">
              {{ dep.nombre }}
            </h3>
            <span class="mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full text-white bg-senado-primary">
              {{ dep.total }}
            </span>
          </div>
        </button>
      </div>

      <!-- ========================================== -->
      <!-- DETALLE DEL DEPARTAMENTO SELECCIONADO      -->
      <!-- ========================================== -->
      <section v-if="departamentoSeleccionado && !cargando && !error" class="space-y-6">

        <div v-if="senadoresDelDepartamento.length > 0">
          <!--
            Un único grupo de 8. Los 4 titulares van primero en el DOM
            y después los 4 suplentes, pero sin ningún rótulo ni separación
            que los distinga visualmente.
          -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <NuxtLink
              v-for="senador in senadoresDelDepartamento"
              :key="senador.id"
              :to="enlaceDe(senador)"
              class="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex items-center gap-3 p-3"
            >
              <div class="flex-shrink-0">
                <img
                  :src="senador.foto || defaultAvatar"
                  :alt="senador.name"
                  class="w-16 h-16 rounded-full object-cover border-2 group-hover:scale-105 transition-transform"
                  :style="{ borderColor: senador.partyColor || '#611717' }"
                  @error="(e) => (e.target.src = defaultAvatar)"
                />
              </div>

              <div class="flex-1 min-w-0">
                <h3 class="font-bold text-[#611717] text-sm leading-tight line-clamp-2 group-hover:underline">
                  {{ senador.name }}
                </h3>
                <p class="text-xs text-gray-500 mt-0.5 truncate">
                  {{ senador.department }}
                </p>
                <div class="flex items-start gap-1.5 mt-1 flex-wrap">
                  <span
                    class="text-[10px] font-bold px-1.5 py-0.5 rounded text-white shrink-0"
                    :style="{ backgroundColor: senador.partyColor || '#611717' }"
                  >
                    {{ senador.partyShort }}
                  </span>
                </div>
              </div>

              <Icon
                name="mdi:chevron-right"
                class="text-xl text-gray-300 group-hover:text-[#611717] transition-colors flex-shrink-0"
              />
            </NuxtLink>
          </div>
        </div>

        <!-- Sin senadores -->
        <div
          v-else
          class="text-center py-12 bg-white rounded-2xl border border-gray-100"
        >
          <Icon name="mdi:account-off-outline" class="text-5xl text-gray-300 mb-3" />
          <p class="text-gray-500">No hay senadores registrados en este departamento</p>
        </div>
      </section>

      <!-- Botón volver -->
      <div class="text-center mt-12">
        <button
          type="button"
          class="inline-flex items-center gap-2 text-[#611717] hover:text-[#3a060d] transition-colors text-sm md:text-base font-medium"
          @click="volver"
        >
          <Icon name="mdi:arrow-left" class="text-lg" />
          {{ textoVolver }}
        </button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useVolver } from '~/composables/useVolver'
import { usePlenoCamaral } from '~/composables/usePlenoCamaral'

const { volver, textoVolver } = useVolver()

useHead({
  title: 'Brigadas | Senado de Bolivia',
  meta: [
    {
      name: 'description',
      content: 'Brigadas del Senado de Bolivia por departamento: senadores que representan a cada uno de los nueve departamentos.'
    }
  ]
})

const defaultAvatar =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2250%22 fill=%22%23e5e7eb%22/%3E%3Ctext x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2240%22 font-family=%22sans-serif%22%3E👤%3C/text%3E%3C/svg%3E'

// ============================================
// DATOS DESDE EL BACKEND
// ============================================
const { estado, cargar } = usePlenoCamaral()

const senadores = computed(() => estado.value.senadores)
const cargando = computed(() => !estado.value.cargada && !estado.value.error)
const error = computed(() => estado.value.error)

try {
  const p = cargar()
  if (p && typeof p.catch === 'function') {
    p.catch((err) => console.warn('⚠️ [brigadas]', err?.message || err))
  }
} catch (err) {
  console.warn('⚠️ [brigadas] Error al cargar:', err?.message || err)
}

// Si la carga SSR falló, se reintenta desde el navegador para que la
// página nunca quede con el spinner eterno al abrir la URL directamente.
onMounted(() => {
  if (!estado.value.cargada || estado.value.senadores.length === 0) {
    cargar(true).catch((e) =>
      console.warn('⚠️ [brigadas] Reintento fallido:', e?.message || e)
    )
  }
})

const reintentar = () => {
  cargar(true).catch((e) => console.warn('⚠️ [brigadas]', e?.message || e))
}

// ============================================
// DEPARTAMENTOS
// ============================================
const NOMBRES_DEPARTAMENTOS = [
  'La Paz',
  'Santa Cruz',
  'Cochabamba',
  'Chuquisaca',
  'Oruro',
  'Potosí',
  'Tarija',
  'Beni',
  'Pando'
]

const departamentoSeleccionado = ref(null)

/** Quita tildes para comparar nombres de departamento. */
const sinTildes = (t) =>
  String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/** Cuenta senadores (titulares + suplentes) por departamento. */
const departamentosConConteo = computed(() => {
  return NOMBRES_DEPARTAMENTOS.map((nombre) => {
    const clave = sinTildes(nombre)
    const total = senadores.value.filter(
      (s) => sinTildes(s.department) === clave
    ).length
    return { nombre, total }
  })
})

/**
 * Senadores del departamento elegido.
 *
 * ORDEN: primero los 4 titulares, después los 4 suplentes.
 * No se añade ninguna propiedad que los distinga en la vista.
 */
const senadoresDelDepartamento = computed(() => {
  if (!departamentoSeleccionado.value) return []

  const clave = sinTildes(departamentoSeleccionado.value.nombre)
  const delDepto = senadores.value.filter(
    (s) => sinTildes(s.department) === clave
  )

  const porEscaño = (a, b) => (a.seatNumber || 0) - (b.seatNumber || 0)

  const titulares = delDepto.filter((s) => s.tipo === 'titular').sort(porEscaño)
  const suplentes = delDepto.filter((s) => s.tipo === 'suplente').sort(porEscaño)

  return [...titulares, ...suplentes]
})

// ============================================
// ACCIONES
// ============================================
const toggleDepartamento = (dep) => {
  departamentoSeleccionado.value =
    departamentoSeleccionado.value?.nombre === dep.nombre ? null : dep

  if (process.client) {
    // Espera al render antes de desplazar
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 100)
  }
}

/** Enlace al perfil según el tipo de senador. */
const enlaceDe = (senador) =>
  senador.tipo === 'suplente' && senador.slug
    ? `/senador/suplente/${senador.slug}`
    : `/senador/${senador.slug}`
</script>
