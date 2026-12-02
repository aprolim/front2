<!-- components/senador/ConteosLegislativos.vue -->
<!--
  Tarjeta con el trabajo legislativo de un senador.

  Muestra 6 contadores agrupados en 3 columnas. Cada uno enlaza a su
  página con el filtro por proyectista ya aplicado, de modo que al hacer
  clic se ve solo el trabajo de ese senador:

    /proyectos-aprobados?proyectista=Nombre%20Completo

  Los conteos vienen de GET /api/pleno-camaral/conteos/:slug
-->
<template>
  <div class="bg-white">
    <!-- Cargando -->
    <div v-if="cargando" class="py-[3vw] text-center">
      <div class="inline-block w-[2vw] h-[2vw] border-[0.2vw] border-senado-primary border-t-transparent rounded-full animate-spin"></div>
    </div>

    <!-- Sin datos: no se muestra nada para no dejar un hueco vacío -->
    <div v-else-if="!conteos" class="hidden"></div>

    <!-- Tarjeta de conteos -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-3 gap-[2vw] sm:gap-[1.2vw] p-[3vw] sm:p-[1.5vw]">

      <!-- ==================================== -->
      <!-- LEGISLACIÓN                          -->
      <!-- ==================================== -->
      <div class="rounded-[1.2vw] sm:rounded-[0.7vw] overflow-hidden border border-[#E8DFC4]">
        <div class="bg-[#EFE6C8] px-[2vw] sm:px-[1vw] py-[1.5vw] sm:py-[0.7vw] text-center">
          <h3 class="text-[3vw] sm:text-[1vw] font-bold text-senado-primary tracking-wide">
            LEGISLACIÓN
          </h3>
        </div>

        <ul class="bg-[#FAF7EE] p-[2vw] sm:p-[0.9vw] space-y-[1.5vw] sm:space-y-[0.6vw]">
          <li v-for="item in legislacion" :key="item.label">
            <NuxtLink
              :to="item.url"
              class="group flex items-center justify-between gap-[1.5vw] sm:gap-[0.6vw]"
            >
              <span class="flex items-center gap-[1vw] sm:gap-[0.4vw] text-[2.6vw] sm:text-[0.88vw] text-gray-800 group-hover:text-senado-primary group-hover:underline leading-snug">
                <svg class="w-[1.8vw] sm:w-[0.6vw] h-[1.8vw] sm:h-[0.6vw] shrink-0 text-senado-gold-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7" />
                </svg>
                {{ item.label }}
              </span>
              <span
                class="shrink-0 min-w-[6vw] sm:min-w-[2.1vw] px-[1.2vw] sm:px-[0.5vw] py-[0.4vw] sm:py-[0.15vw] rounded-full text-white text-[2.2vw] sm:text-[0.75vw] font-bold text-center"
                :class="item.valor > 0 ? 'bg-senado-primary' : 'bg-gray-400'"
              >
                {{ item.valor }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- ==================================== -->
      <!-- FISCALIZACIÓN                        -->
      <!-- ==================================== -->
      <div class="rounded-[1.2vw] sm:rounded-[0.7vw] overflow-hidden border border-[#E8DFC4]">
        <div class="bg-[#EFE6C8] px-[2vw] sm:px-[1vw] py-[1.5vw] sm:py-[0.7vw] text-center">
          <h3 class="text-[3vw] sm:text-[1vw] font-bold text-senado-primary tracking-wide">
            FISCALIZACIÓN
          </h3>
        </div>

        <ul class="bg-[#FAF7EE] p-[2vw] sm:p-[0.9vw] space-y-[1.5vw] sm:space-y-[0.6vw]">
          <li v-for="item in fiscalizacion" :key="item.label">
            <NuxtLink
              :to="item.url"
              class="group flex items-center justify-between gap-[1.5vw] sm:gap-[0.6vw]"
            >
              <span class="flex items-center gap-[1vw] sm:gap-[0.4vw] text-[2.6vw] sm:text-[0.88vw] text-gray-800 group-hover:text-senado-primary group-hover:underline leading-snug">
                <svg class="w-[1.8vw] sm:w-[0.6vw] h-[1.8vw] sm:h-[0.6vw] shrink-0 text-senado-gold-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7" />
                </svg>
                {{ item.label }}
              </span>
              <span
                class="shrink-0 min-w-[6vw] sm:min-w-[2.1vw] px-[1.2vw] sm:px-[0.5vw] py-[0.4vw] sm:py-[0.15vw] rounded-full text-white text-[2.2vw] sm:text-[0.75vw] font-bold text-center"
                :class="item.valor > 0 ? 'bg-senado-primary' : 'bg-gray-400'"
              >
                {{ item.valor }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- ==================================== -->
      <!-- GESTIÓN                              -->
      <!-- ==================================== -->
      <div class="rounded-[1.2vw] sm:rounded-[0.7vw] overflow-hidden border border-[#E8DFC4]">
        <div class="bg-[#EFE6C8] px-[2vw] sm:px-[1vw] py-[1.5vw] sm:py-[0.7vw] text-center">
          <h3 class="text-[3vw] sm:text-[1vw] font-bold text-senado-primary tracking-wide">
            GESTIÓN
          </h3>
        </div>

        <ul class="bg-[#FAF7EE] p-[2vw] sm:p-[0.9vw] space-y-[1.5vw] sm:space-y-[0.6vw]">
          <li v-for="item in gestion" :key="item.label">
            <NuxtLink
              :to="item.url"
              class="group flex items-center justify-between gap-[1.5vw] sm:gap-[0.6vw]"
            >
              <span class="flex items-center gap-[1vw] sm:gap-[0.4vw] text-[2.6vw] sm:text-[0.88vw] text-gray-800 group-hover:text-senado-primary group-hover:underline leading-snug">
                <svg class="w-[1.8vw] sm:w-[0.6vw] h-[1.8vw] sm:h-[0.6vw] shrink-0 text-senado-gold-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7" />
                </svg>
                {{ item.label }}
              </span>
              <span
                class="shrink-0 min-w-[6vw] sm:min-w-[2.1vw] px-[1.2vw] sm:px-[0.5vw] py-[0.4vw] sm:py-[0.15vw] rounded-full text-white text-[2.2vw] sm:text-[0.75vw] font-bold text-center"
                :class="item.valor > 0 ? 'bg-senado-primary' : 'bg-gray-400'"
              >
                {{ item.valor }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  /** Nombre exacto del senador tal como está en la base */
  nombre: { type: String, required: true },
  /** Slug para consultar los conteos al backend */
  slug: { type: String, required: true }
})

const config = useRuntimeConfig()
const API_URL = (config.public.apiUrl || 'https://demoback.senado.gob.bo/api')
  .replace(/\/$/, '')

const conteos = ref(null)
const cargando = ref(false)

/**
 * Enlace a la página con el filtro por proyectista ya aplicado.
 * Así al hacer clic se ve solo el trabajo de este senador.
 */
const enlace = (ruta) => `${ruta}?proyectista=${encodeURIComponent(props.nombre)}`

const legislacion = computed(() => {
  const c = conteos.value?.legislacion || {}
  return [
    { label: 'Proyectos de Ley Aprobados', valor: c.aprobados ?? 0, url: enlace('/proyectos-aprobados') },
    { label: 'Proyectos de Ley en Tratamiento (Origen Senado)', valor: c.tratamiento ?? 0, url: enlace('/proyectos-tratamiento') }
  ]
})

const fiscalizacion = computed(() => {
  const c = conteos.value?.fiscalizacion || {}
  return [
    { label: 'Peticiones de Informe Escrito', valor: c.informeEscrito ?? 0, url: enlace('/peticiones-informe-escrito') },
    { label: 'Peticiones de Informe Oral', valor: c.informeOral ?? 0, url: enlace('/peticiones-informe-oral') }
  ]
})

const gestion = computed(() => {
  const c = conteos.value?.gestion || {}
  return [
    { label: 'Minutas de Comunicación', valor: c.minutas ?? 0, url: enlace('/minutas-comunicacion') },
    { label: 'Homenajes Camarales', valor: c.homenajes ?? 0, url: enlace('/homenajes-camarales') }
  ]
})

const cargar = async () => {
  if (!props.slug || !props.nombre) return

  cargando.value = true

  try {
    const res = await fetch(`${API_URL}/pleno-camaral/conteos/${encodeURIComponent(props.slug)}`)

    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const json = await res.json()

    if (json.success) {
      conteos.value = json
    }
  } catch (e) {
    // Sin conteos simplemente no se muestra la tarjeta
    console.warn('⚠️ [ConteosLegislativos]', e?.message || e)
    conteos.value = null
  } finally {
    cargando.value = false
  }
}

// Se recarga si cambia el senador (navegación entre perfiles)
watch(
  () => props.slug,
  () => cargar(),
  { immediate: true }
)
</script>
