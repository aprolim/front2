<!-- pages/directiva-camaral.vue -->
<template>
  <div class="min-h-screen bg-white py-12 relative overflow-hidden">
    <!-- Fondo de marca de agua -->
    <div 
      class="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40"
      style="background-image: url('/background/fondo3.png');"
    ></div>
    <div class="absolute inset-0 bg-white/70"></div>

    <div class="relative z-10 mx-auto w-[85%]">
      <!-- Título -->
      <div class="mb-12 text-center">
        <h1 class="text-[4vw] font-bold text-senado-primary leading-tight flex flex-col items-center text-center">
          Directiva Camaral
          <div class="w-[12vw] h-1 bg-senado-gold-dark mt-[.5vw] rounded-full"></div>
        </h1>

      </div>

      <!-- Estado de carga -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="inline-block w-12 h-12 border-4 border-[#611717] border-t-transparent rounded-full animate-spin"></div>
        <p class="ml-4 text-gray-500">Cargando directiva...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-12 bg-red-50 rounded-xl border border-red-200">
        <p class="text-red-600 font-medium">{{ error }}</p>
        <button @click="fetchDirectiva" class="mt-4 px-6 py-2 bg-[#611717] text-white rounded-lg hover:bg-[#3a060d] transition text-sm">
          Reintentar
        </button>
      </div>

      <!-- Contenido -->
      <template v-else>
        <!-- Presidente -->
        <div class="max-w-4xl mx-auto mb-16" v-if="directiva.presidente">
          <div class="text-center mb-8">
            <span class="text-sm font-bold text-senado-primary uppercase tracking-wider">Presidente</span>
            <div class="w-16 h-0.5 bg-senado-primary mx-auto mt-2"></div>
          </div>
          <div
            class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-shadow"
          >
            <div class="flex flex-col md:flex-row items-center p-8 gap-8">
              <!-- ✅ La foto es un enlace al perfil del senador -->
              <NuxtLink
                :to="`/senador/${directiva.presidente.slug}`"
                class="flex-shrink-0 group"
                :aria-label="`Ver perfil de ${directiva.presidente.name}`"
                :title="`Ver perfil de ${directiva.presidente.name}`"
              >
                <img
                  :src="getImageUrl(directiva.presidente.foto)"
                  :alt="directiva.presidente.name"
                  class="w-[14vw] h-[14vw] rounded-full object-cover border-4 shadow-lg bg-gray-200 transition-transform duration-300 group-hover:scale-105"
                  width="200"
                  height="200"
                  fetchpriority="high"
                  decoding="async"
                  :style="{ borderColor: directiva.presidente.partyColor || '#e3d194' }"
                  @error="(e) => e.target.src = defaultAvatar"
                />
              </NuxtLink>
              <div class="flex-1 text-center md:text-left">
                <h2 class="text-2xl md:text-3xl font-bold text-senado-primary">
                  <!-- ✅ El nombre también enlaza al perfil -->
                  <NuxtLink
                    :to="`/senador/${directiva.presidente.slug}`"
                    class="hover:underline"
                  >
                    {{ directiva.presidente.name }}
                  </NuxtLink>
                </h2>
                <div class="flex items-center justify-center md:justify-start gap-3 mt-2 flex-wrap">
                  <span
                    class="text-sm font-medium px-3 py-1 rounded-full"
                    :style="{
                      backgroundColor: (directiva.presidente.partyColor || '#2E7078') + '20',
                      color: directiva.presidente.partyColor || '#2E7078'
                    }"
                  >
                    {{ directiva.presidente.partyShort || directiva.presidente.party || 'Sin partido' }}
                  </span>
                  <span class="text-sm text-gray-500">
                    {{ directiva.presidente.department }}
                  </span>
                </div>
                <p class="text-senado-primary font-semibold mt-3 text-lg">
                  Presidente del Senado
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Vicepresidencias -->
        <div class="max-w-5xl mx-auto mb-16" v-if="directiva.vicepresidencias && directiva.vicepresidencias.length > 0">
          <div class="text-center mb-8">
            <span class="text-sm font-bold text-senado-primary uppercase tracking-wider">Vicepresidencias</span>
            <div class="w-16 h-0.5 bg-senado-primary mx-auto mt-2"></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              v-for="cargo in directiva.vicepresidencias"
              :key="cargo.id"
              class="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div class="flex items-center gap-4 p-6">
                <!-- ✅ La foto es un enlace al perfil del senador -->
                <NuxtLink
                  :to="`/senador/${cargo.slug}`"
                  class="flex-shrink-0 group"
                  :aria-label="`Ver perfil de ${cargo.name}`"
                  :title="`Ver perfil de ${cargo.name}`"
                >
                  <img
                    :src="getImageUrl(cargo.foto)"
                    :alt="cargo.name"
                    class="w-[12vw] h-[12vw] rounded-full object-cover border-2 transition-transform duration-300 group-hover:scale-105"
                    :style="{ borderColor: cargo.partyColor || '#ccc' }"
                    @error="(e) => e.target.src = defaultAvatar"
                  />
                </NuxtLink>
                <div class="flex-1 min-w-0">
                  <h3 class="text-lg font-bold text-senado-primary">
                    <!-- ✅ El nombre también enlaza al perfil -->
                    <NuxtLink
                      :to="`/senador/${cargo.slug}`"
                      class="hover:underline"
                    >
                      {{ cargo.name }}
                    </NuxtLink>
                  </h3>
                  <div class="flex items-center gap-2 flex-wrap mt-1">
                    <span
                      class="text-xs font-medium px-2 py-0.5 rounded"
                      :style="{
                        backgroundColor: (cargo.partyColor || '#2E7078') + '20',
                        color: cargo.partyColor || '#2E7078'
                      }"
                    >
                      {{ cargo.partyShort || cargo.party || 'Sin partido' }}
                    </span>
                    <span class="text-xs text-gray-500">
                      {{ cargo.department }}
                    </span>
                  </div>
                  <p class="text-sm font-semibold text-senado-primary mt-2">
                    {{ cargo.cargo || 'Vicepresidencia' }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Secretarías -->
        <div class="max-w-5xl mx-auto mb-16" v-if="directiva.secretarias && directiva.secretarias.length > 0">
          <div class="text-center mb-8">
            <span class="text-sm font-bold text-senado-primary uppercase tracking-wider">Secretarías</span>
            <div class="w-16 h-0.5 bg-senado-primary mx-auto mt-2"></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="cargo in directiva.secretarias"
              :key="cargo.id"
              class="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div class="flex flex-col items-center p-6 text-center">
                <!-- ✅ La foto es un enlace al perfil del senador -->
                <NuxtLink
                  :to="`/senador/${cargo.slug}`"
                  class="group"
                  :aria-label="`Ver perfil de ${cargo.name}`"
                  :title="`Ver perfil de ${cargo.name}`"
                >
                  <img
                    :src="getImageUrl(cargo.foto)"
                    :alt="cargo.name"
                    class="w-[12vw] h-[12vw] rounded-full object-cover border-2 transition-transform duration-300 group-hover:scale-105"
                    :style="{ borderColor: cargo.partyColor || '#ccc' }"
                    @error="(e) => e.target.src = defaultAvatar"
                  />
                </NuxtLink>
                <h3 class="text-base font-bold text-senado-primary mt-3 truncate w-full">
                  <!-- ✅ El nombre también enlaza al perfil -->
                  <NuxtLink
                    :to="`/senador/${cargo.slug}`"
                    class="hover:underline"
                  >
                    {{ cargo.name }}
                  </NuxtLink>
                </h3>
                <div class="flex items-center gap-2 flex-wrap mt-1 justify-center">
                  <span
                    class="text-xs font-medium px-2 py-0.5 rounded"
                    :style="{
                      backgroundColor: (cargo.partyColor || '#2E7078') + '20',
                      color: cargo.partyColor || '#2E7078'
                    }"
                  >
                    {{ cargo.partyShort || cargo.party || 'Sin partido' }}
                  </span>
                </div>
                <p class="text-sm font-semibold text-senado-primary mt-2">
                  {{ cargo.cargo || 'Secretaría' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- Botón volver -->
      <div class="text-center">
        <button type="button"    to="/"
          class="inline-flex items-center gap-2 text-senado-primary hover:text-senado-primary-dark transition-colors text-[1.1vw] font-medium"
         @click="volver">
          <ClientOnly>
            <Icon name="material-symbols:arrow-back-rounded" class="text-[1.5vw]" />
            <template #fallback>
              <span class="text-[1.5vw]">←</span>
            </template>
          </ClientOnly>
          {{ textoVolver }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useVolver } from '~/composables/useVolver'

const { volver, textoVolver } = useVolver()

import { ref, onMounted } from 'vue'

const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2250%22 fill=%22%23e5e7eb%22/%3E%3Ctext x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2240%22 font-family=%22sans-serif%22%3E👤%3C/text%3E%3C/svg%3E'

// 🔥 URL del backend donde están las imágenes
const API_BASE_URL = 'https://demoback.senado.gob.bo'

const directiva = ref({
  presidente: null,
  vicepresidencias: [],
  secretarias: []
})
const loading = ref(false)
const error = ref(null)

// 🔥 Función para construir la URL completa de la imagen
const getImageUrl = (path) => {
  if (!path) return defaultAvatar
  // Si ya es una URL completa, devolverla
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  // Si es una ruta relativa (empieza con /), agregar la URL del backend
  if (path.startsWith('/')) {
    return `${API_BASE_URL}${path}`
  }
  return path
}

const fetchDirectiva = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await fetch(`${API_BASE_URL}/api/legisladores/directiva`)
    const result = await response.json()

    if (result.success && result.data) {
      directiva.value = result.data
      console.log('✅ Directiva cargada:', directiva.value)

      // ⚡ Precarga de fotos en segundo plano (no bloquea el render)
      precargarFotosDirectiva(result.data)
    } else {
      throw new Error(result.message || 'Error al cargar la directiva')
    }
  } catch (err) {
    console.error('❌ Error:', err)
    error.value = err.message || 'Error al cargar la directiva'
  } finally {
    loading.value = false
  }
}

/**
 * Descarga las 6 fotos de la directiva con antelación para que el navegador
 * las pinte desde caché y no haya hueco al mostrarse.
 */
const precargarFotosDirectiva = (d) => {
  if (typeof window === 'undefined' || !d) return

  const miembros = [
    d.presidente,
    ...(d.vicepresidencias || []),
    ...(d.secretarias || [])
  ].filter(Boolean)

  for (const m of miembros) {
    if (!m.foto) continue
    const img = new Image()
    img.decoding = 'async'
    img.src = getImageUrl(m.foto)
  }
}

onMounted(() => {
  fetchDirectiva()
})
</script>