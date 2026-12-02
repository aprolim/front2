<template>
  <div class="min-h-screen bg-white py-[4vw]">
    <div class="mx-auto w-[90%]">

      <!-- Título -->
    
      <div class="mb-12 text-center">
        <h1 class="text-[4vw] font-bold text-senado-primary leading-tight flex flex-col items-center text-center">
          Comisiones y Comités
          <div class="w-[12vw] h-1 bg-senado-gold-dark mt-[.5vw] rounded-full"></div>
        </h1>

      </div>

      <!-- Estado de carga -->
      <div v-if="loading" class="flex justify-center items-center py-[8vw]">
        <div class="inline-block w-[3vw] h-[3vw] border-[0.25vw] border-[#611717] border-t-transparent rounded-full animate-spin"></div>
        <p class="ml-[1.5vw] text-gray-500 text-[1.1vw]">Cargando comisiones...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-[6vw] bg-red-50 rounded-[0.8vw] border border-red-200">
        <div class="text-[3vw] mb-[1vw]">⚠️</div>
        <p class="text-red-600 font-medium text-[1.1vw]">{{ error }}</p>
        <button @click="fetchComisiones" class="mt-[2vw] px-[3vw] py-[1vw] bg-[#611717] text-white rounded-[0.5vw] hover:bg-[#3a060d] transition text-[1vw]">
          Reintentar
        </button>
      </div>

      <!-- Contenido -->
      <template v-else>
        <!-- Buscador Mejorado -->
        <div class="max-w-[60vw] mx-auto mb-[4vw]">
          <div class="relative flex items-center">
            <div class="absolute left-[2vw] text-gray-400 flex items-center justify-center">
              <Icon name="mdi:magnify" class="text-[1.8vw]" />
            </div>
            
            <input
              v-model="busqueda"
              type="text"
              placeholder="Buscar comisión, comité o senador..."
              class="w-full pl-[5vw] pr-[4vw] py-[1.4vw] border border-gray-300 rounded-full text-[1.1vw] focus:outline-none focus:ring-2 focus:ring-senado-primary focus:border-transparent bg-white shadow-sm transition-all"
            />
            
            <button
              v-if="busqueda"
              @click="limpiarBusqueda"
              class="absolute right-[2vw] text-gray-400 hover:text-gray-600 flex items-center justify-center p-[0.5vw]"
              title="Limpiar búsqueda"
            >
              <Icon name="mdi:close" class="text-[1.5vw]" />
            </button>
          </div>
          <div v-if="busqueda" class="text-[0.95vw] text-gray-500 mt-[0.8vw] text-center">
            {{ resultadosCount }} resultado{{ resultadosCount !== 1 ? 's' : '' }} encontrado{{ resultadosCount !== 1 ? 's' : '' }}
          </div>
        </div>

        <!-- Lista de Comisiones -->
        <div class="max-w-[80vw] mx-auto space-y-[1.2vw]">
          <div
            v-for="comision in comisionesFiltradas"
            :key="comision.nombre"
            class="bg-white rounded-[0.8vw] shadow-md border overflow-hidden hover:shadow-lg transition-shadow"
            :class="comision.destacado ? 'border-senado-primary border-2' : 'border-gray-200'"
          >
            <!-- Cabecera -->
            <div
              @click="toggleItem(comision.nombre)"
              class="flex items-center justify-between px-[3vw] py-[1.2vw] cursor-pointer hover:bg-gray-50 transition-colors"
              :class="isOpen(comision.nombre) ? 'bg-senado-gold-lightest' : ''"
            >
              <div class="flex items-center gap-[1.5vw] flex-wrap">
                <div class="flex items-center gap-[1vw]">
                  <span
                    class="text-[1.2vw] font-bold"
                    :class="isOpen(comision.nombre) ? 'text-senado-primary' : 'text-gray-500'"
                  >
                    {{ isOpen(comision.nombre) ? '▾' : '▸' }}
                  </span>
                  <h2 class="text-[1.2vw] font-bold text-senado-primary" v-html="resaltarTexto(comision.nombre)"></h2>
                </div>
                
                <!-- 🔥 SE ELIMINÓ LA ETIQUETA AZUL DE "Comisión" AQUÍ -->
                <!-- 🔥 SE ELIMINÓ EL CONTADOR "N comités" AQUÍ -->
                <span v-if="comision.destacado" class="text-[0.65vw] font-semibold px-[0.8vw] py-[0.25vw] rounded-full bg-yellow-100 text-yellow-700">
                  ✦ Coincidencia
                </span>
              </div>
              <div class="text-gray-400 text-[0.75vw]">
                {{ isOpen(comision.nombre) ? 'Cerrar ▲' : 'Abrir ▼' }}
              </div>
            </div>

            <!-- Contenido -->
            <!-- ⚡ El contenido queda SIEMPRE montado (no v-if) para que el
                 navegador descargue las imágenes aunque la pestaña esté
                 cerrada. La animación se hace por altura (max-height). -->
            <div
              class="overflow-hidden transition-all duration-300 ease-out"
              :class="isOpen(comision.nombre) ? 'max-h-[6000px] opacity-100' : 'max-h-0 opacity-0'"
            >
              <div class="px-[2vw] pb-[1.5vw] pt-[0.8vw]">

                  <!-- Presidente: foto a la izquierda y texto a la derecha,
                       formando un bloque que va CENTRADO en la tarjeta -->
                  <div v-if="comision.presidente" class="mb-[1vw]">
                    <div class="w-full bg-gray-50 rounded-[0.8vw] px-[2vw] py-[1vw] border border-gray-100 flex items-center justify-center">
                      <!-- Bloque interno: se centra como conjunto y mantiene
                           la foto a la izquierda del texto -->
                      <div class="flex items-center gap-[1.5vw]">

                        <NuxtLink
                          :to="`/senador/${generarSlug(comision.presidente.nombreCompleto)}`"
                          class="flex-shrink-0"
                        >
                          <img
                            :src="getImageUrl(comision.presidente.foto)"
                            :alt="comision.presidente.nombreCompleto"
                            width="160"
                            height="160"
                            loading="eager"
                            decoding="async"
                            class="w-[8vw] h-[8vw] rounded-full object-cover border-[0.2vw] flex-shrink-0 bg-gray-200 hover:scale-105 transition-transform"
                            :style="{ borderColor: comision.presidente.color || '#ccc' }"
                            @error="(e) => e.target.src = defaultAvatar"
                          />
                        </NuxtLink>

                        <div class="min-w-0 flex flex-col gap-[0.25vw]">
                          <NuxtLink
                            :to="`/senador/${generarSlug(comision.presidente.nombreCompleto)}`"
                            class="text-[1.1vw] font-bold text-senado-primary hover:underline leading-tight"
                          >
                            {{ comision.presidente.nombreCompleto }}
                          </NuxtLink>

                          <span class="text-[0.95vw] font-bold text-gray-800 uppercase tracking-wider mt-[0.15vw]">
                            {{ obtenerPrimeraPalabra(comision.presidente.cargo) || 'SENADOR' }}
                          </span>

                          <span
                            class="self-start text-[1vw] font-bold px-[1.2vw] py-[0.3vw] rounded-md whitespace-nowrap tracking-wide shadow-sm"
                            :style="{
                              backgroundColor: comision.presidente.color + '20',
                              color: comision.presidente.color || '#666',
                              border: `1px solid ${comision.presidente.color || '#ccc'}`
                            }"
                          >
                          {{ comision.presidente.partido }}
                        </span>
                        </div>

                      </div>

                    </div>
                  </div>

                  <!-- Comités (En 2 Columnas, alturas iguales) -->
                  <div v-if="comision.comites && comision.comites.length > 0" class="border-t border-gray-100 pt-[1vw]">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-[1vw] items-stretch">
                      <div
                        v-for="comite in comision.comites"
                        :key="comite.nombre"
                        class="bg-gray-50 rounded-[0.8vw] px-[1.5vw] py-[1vw] border flex flex-col h-full"
                        :class="comite.destacado ? 'border-senado-primary border-2 bg-senado-gold-lightest' : 'border-gray-100'"
                      >
                        <!-- Título del comité (arriba) -->
                        <div class="flex items-start gap-[0.6vw] flex-wrap mb-[0.8vw]">
                          <h4 class="font-semibold text-gray-800 text-[1vw] leading-tight" v-html="resaltarTexto(formatearTitulo(comite.nombre))"></h4>
                          
                          <span v-if="comite.destacado" class="text-[0.6vw] font-semibold px-[0.6vw] py-[0.15vw] rounded-full bg-yellow-100 text-yellow-700 mt-[0.2vw]">
                            ✦ Coincidencia
                          </span>
                        </div>

                        <!-- Tarjeta del Secretario -->
                        <div v-if="comite.secretario" class="w-full bg-white rounded-[0.8vw] px-[1.5vw] py-[1vw] border border-gray-100 flex items-center gap-[1.5vw] mt-auto">
                          <NuxtLink
                            :to="`/senador/${generarSlug(comite.secretario.nombreCompleto)}`"
                            class="flex-shrink-0"
                          >
                            <img
                              :src="getImageUrl(comite.secretario.foto)"
                              :alt="comite.secretario.nombreCompleto"
                              width="160"
                              height="160"
                              loading="eager"
                              decoding="async"
                              class="w-[8vw] h-[8vw] rounded-full object-cover border-[0.2vw] flex-shrink-0 bg-gray-200"
                              :style="{ borderColor: comite.secretario.color || '#ccc' }"
                              @error="(e) => e.target.src = defaultAvatar"
                            />
                          </NuxtLink>
                          <div class="flex-1 min-w-0 flex flex-col gap-[0.3vw]">
                            <div class="flex items-center flex-wrap w-full">
                              <NuxtLink
                                :to="`/senador/${generarSlug(comite.secretario.nombreCompleto)}`"
                                class="text-[1.1vw] font-bold text-senado-primary hover:underline leading-tight break-words"
                              >
                                {{ comite.secretario.nombreCompleto }}
                              </NuxtLink>
                            </div>
                            
                            <!-- Cargo arriba y Partido abajo -->
                            <div class="flex flex-col items-start gap-[0.25vw]">
                              <span class="text-[0.95vw] font-bold text-gray-800 uppercase tracking-wider mt-[0.15vw]">
                                {{ obtenerPrimeraPalabra(comite.secretario.cargo) || 'SENADOR' }}
                              </span>
                              <span
                                class="text-[1vw] font-bold px-[1.2vw] py-[0.3vw] rounded-md whitespace-nowrap tracking-wide shadow-sm"
                                :style="{
                                  backgroundColor: comite.secretario.color + '20',
                                  color: comite.secretario.color || '#666',
                                  border: `1px solid ${comite.secretario.color || '#ccc'}`
                                }"
                              >
                                {{ comite.secretario.partido }}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
          </div>
        </div>

        <!-- Sin resultados -->
        <div v-if="comisionesFiltradas.length === 0" class="text-center py-[8vw]">
          <div class="flex justify-center mb-[1.5vw] text-gray-300">
             <Icon name="mdi:file-search-outline" class="text-[5vw]" />
          </div>
          <h3 class="text-[1.6vw] font-bold text-gray-700 mb-[0.8vw]">No se encontraron resultados</h3>
          <p class="text-gray-500 text-[1.1vw]">No hay comisiones, comités o senadores que coincidan con "<strong>{{ busqueda }}</strong>"</p>
          <button
            @click="limpiarBusqueda"
            class="mt-[2.5vw] text-senado-primary hover:underline text-[1.1vw] font-medium flex items-center gap-[0.5vw] mx-auto"
          >
            <Icon name="mdi:backspace-outline" class="text-[1.2vw]" />
            Limpiar búsqueda
          </button>
        </div>

        <!-- Botón volver -->
        <div class="mt-[5vw] text-center">
          <button type="button"      to="/"
            class="inline-flex items-center gap-[0.8vw] text-senado-primary hover:text-senado-primary-dark transition-colors text-[1.1vw] font-medium"
           @click="volver">
            <Icon name="mdi:arrow-left" class="text-[1.4vw]" />
            {{ textoVolver }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { useVolver } from '~/composables/useVolver'

const { volver, textoVolver } = useVolver()

import { ref, computed, onMounted } from 'vue'

// ========================================== //
// CONSTANTES
// ========================================== //
const API_BASE_URL = 'https://demoback.senado.gob.bo'
const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2250%22 fill=%22%23e5e7eb%22/%3E%3Ctext x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2240%22 font-family=%22sans-serif%22%3E👤%3C/text%3E%3C/svg%3E'

// ========================================== //
// ESTADO
// ========================================== //
const comisionesData = ref([])
const loading = ref(false)
const error = ref(null)
const itemsAbiertos = ref(new Set())
const busqueda = ref('')

// ========================================== //
// FUNCIONES
// ========================================== //
const getImageUrl = (path) => {
  if (!path) return defaultAvatar
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (path.startsWith('/')) {
    return `${API_BASE_URL}${path}`
  }
  return path
}

const generarSlug = (nombre) => {
  if (!nombre) return ''
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

// Extrae solo la primera palabra del cargo
const obtenerPrimeraPalabra = (texto) => {
  if (!texto) return ''
  return texto.trim().split(/\s+/)[0]
}

const toggleItem = (nombre) => {
  if (itemsAbiertos.value.has(nombre)) {
    itemsAbiertos.value.delete(nombre)
  } else {
    itemsAbiertos.value.add(nombre)
  }
}

const isOpen = (nombre) => {
  return itemsAbiertos.value.has(nombre)
}

const limpiarBusqueda = () => {
  busqueda.value = ''
}

const normalizarTexto = (texto) => {
  if (!texto) return ''
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const resaltarTexto = (texto) => {
  if (!busqueda.value || !texto) return texto
  const busquedaNormalizada = normalizarTexto(busqueda.value)
  const textoNormalizado = normalizarTexto(texto)
  const index = textoNormalizado.indexOf(busquedaNormalizada)
  if (index === -1) return texto
  const inicio = texto.substring(0, index)
  const coincidencia = texto.substring(index, index + busqueda.value.length)
  const fin = texto.substring(index + busqueda.value.length)
  return `${inicio}<span class="bg-yellow-200 font-bold">${coincidencia}</span>${fin}`
}

// ========================================== //
// PRECARGA DE IMÁGENES
// ========================================== //
/**
 * Mapa url -> true cuando la imagen ya está en caché del navegador.
 * Así el <img> puede pintarse al instante al abrir la pestaña.
 */
const imagenesListas = ref(new Set())

/** Cola de URLs únicas de todas las fotos de la página. */
const urlsImagenes = computed(() => {
  const urls = new Set()
  for (const c of comisionesData.value) {
    if (c.presidente?.foto) urls.add(getImageUrl(c.presidente.foto))
    if (c.presidente?.fotoSuplente) urls.add(getImageUrl(c.presidente.fotoSuplente))
    for (const co of (c.comites || [])) {
      if (co.secretario?.foto) urls.add(getImageUrl(co.secretario.foto))
      if (co.secretario?.fotoSuplente) urls.add(getImageUrl(co.secretario.fotoSuplente))
    }
  }
  return [...urls]
})

/**
 * Descarga las imágenes en segundo plano con concurrencia limitada.
 * Al terminar cada una, se marca como lista para pintarla desde caché.
 */
const precargarImagenes = async (urls, concurrencia = 6) => {
  let idx = 0

  const trabajador = async () => {
    while (idx < urls.length) {
      const url = urls[idx++]
      if (!url || imagenesListas.value.has(url)) continue

      await new Promise((resolve) => {
        const img = new Image()
        // Que el navegador las sirva desde caché al pintarlas luego
        img.decoding = 'async'
        img.onload = img.onerror = () => {
          imagenesListas.value.add(url)
          resolve()
        }
        img.src = url
      })
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrencia, urls.length) }, trabajador)
  )
}

// ========================================== //
// FORMATO DE TÍTULOS
// ========================================== //

/**
 * Conectores que van en minúscula cuando NO son la primera palabra.
 * Ej: "Comité de Constitución, Legislación e Interpretación Legislativa"
 */
const CONECTORES = new Set([
  'de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'o', 'u', 'a', 'al',
  'en', 'con', 'por', 'para', 'sin', 'sobre', 'entre', 'ante', 'bajo',
  'contra', 'desde', 'hasta', 'según', 'tras', 'via', 'vía'
])

/** Nombres propios que conservan su forma original. */
const EXCEPCIONES = new Set([
  'tic', 'onu', 'oit', 'unicef', 'pnud', 'bID', 'fetchef'
])

/**
 * Convierte un texto en MAYÚSCULAS al formato "Tipo Título":
 * cada palabra con inicial mayúscula y los conectores en minúscula.
 *
 *   "COMITÉ DE SISTEMA ELECTORAL, DERECHOS HUMANOS Y EQUIDAD SOCIAL"
 *   → "Comité de Sistema Electoral, Derechos Humanos y Equidad Social"
 */
const formatearTitulo = (texto) => {
  if (!texto) return ''

  return String(texto)
    .toLowerCase()
    .split(/([\s,]+)/) // separa palabras conservando espacios y comas
    .map((parte, indice) => {
      // Separadores: se devuelven tal cual
      if (/^[\s,]+$/.test(parte)) return parte

      const palabra = parte.trim()
      if (!palabra) return parte

      // La primera palabra siempre con mayúscula
      if (indice === 0) {
        return palabra.charAt(0).toUpperCase() + palabra.slice(1)
      }

      // Conectores en minúscula
      if (CONECTORES.has(palabra)) return palabra

      // Siglas y nombres propios: todo en mayúscula
      if (EXCEPCIONES.has(palabra)) return palabra.toUpperCase()

      return palabra.charAt(0).toUpperCase() + palabra.slice(1)
    })
    .join('')
}

// ========================================== //
// FETCH DATA
// ========================================== //
const fetchComisiones = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await fetch(`${API_BASE_URL}/api/legisladores/comisiones`)
    const result = await response.json()

    if (result.success && result.data) {
      comisionesData.value = result.data
      console.log('✅ Comisiones cargadas:', comisionesData.value.length)

      // 🔥 Precarga en segundo plano: NO bloquea el render.
      // Cuando el usuario abra una pestaña, las fotos ya estarán en caché.
      const urls = urlsImagenes.value
      console.log(`🖼️  Precargando ${urls.length} imágenes...`)
      precargarImagenes(urls).then(() => {
        console.log('✅ Imágenes precargadas')
      })
    } else {
      throw new Error(result.message || 'Error al cargar comisiones')
    }
  } catch (err) {
    console.error('❌ Error:', err)
    error.value = err.message || 'Error al cargar comisiones'
  } finally {
    loading.value = false
  }
}

// ========================================== //
// FILTRADO MEJORADO
// ========================================== //
const comisionesFiltradas = computed(() => {
  if (!busqueda.value.trim()) {
    return comisionesData.value
  }

  const busquedaNormalizada = normalizarTexto(busqueda.value)
  const palabras = busquedaNormalizada.split(/\s+/).filter(p => p.length > 0)

  return comisionesData.value.map(comision => {
    const comisionNombre = normalizarTexto(comision.nombre)
    const nombrePresidente = comision.presidente ? normalizarTexto(comision.presidente.nombreCompleto) : ''
    
    let comisionCoincide = false
    let presidenteCoincide = false
    let comitesCoinciden = false

    for (const palabra of palabras) {
      if (comisionNombre.includes(palabra)) {
        comisionCoincide = true
        break
      }
    }

    for (const palabra of palabras) {
      if (nombrePresidente.includes(palabra)) {
        presidenteCoincide = true
        comisionCoincide = true
        break
      }
    }

    const comitesFiltrados = (comision.comites || []).map(comite => {
      const comiteNombre = normalizarTexto(comite.nombre)
      const nombreSecretario = comite.secretario ? normalizarTexto(comite.secretario.nombreCompleto) : ''
      
      let comiteCoincide = false
      let secretarioCoincide = false

      for (const palabra of palabras) {
        if (comiteNombre.includes(palabra)) comiteCoincide = true
        if (nombreSecretario.includes(palabra)) secretarioCoincide = true
      }

      if (comiteCoincide || secretarioCoincide) {
        comitesCoinciden = true
        return { ...comite, destacado: true }
      }
      
      if (comisionCoincide || presidenteCoincide) {
         return { ...comite, destacado: false }
      }

      return null
    }).filter(Boolean)

    if (comisionCoincide || comitesCoinciden) {
      return {
        ...comision,
        destacado: comisionCoincide,
        comites: comitesFiltrados
      }
    }

    return null
  }).filter(Boolean)
})

const resultadosCount = computed(() => {
  return comisionesFiltradas.value.length
})

// ========================================== //
// MOUNTED
// ========================================== //
onMounted(() => {
  fetchComisiones()
})
</script>