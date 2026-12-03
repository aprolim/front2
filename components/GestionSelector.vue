<!-- components/GestionSelector.vue -->
<!--
  Botones de gestión legislativa.

  Se colocan encima de las tablas de Legislación, Fiscalización y Gestión,
  debajo de los filtros. Al pulsar uno se cambia la gestión activa del
  store y la página recarga sus datos con el filtro `creadoDesde` /
  `creadoHasta`.

  Uso:
    <GestionSelector @cambio="cargarDocumentos" />

  El evento `cambio` se emite después de actualizar el store, para que la
  página pueda volver a pedir los datos.
-->
<template>
  <div class="flex flex-wrap items-center justify-center gap-3 mb-5">
    <button
      v-for="g in gestiones"
      :key="g.id"
      type="button"
      @click="seleccionar(g.id)"
      class="px-5 py-2 rounded-full text-sm md:text-base font-semibold border-2 transition-all duration-200"
      :class="esActiva(g.id)
        ? 'bg-[#611717] text-white border-[#611717] shadow-md'
        : 'bg-[#FAF7EE] text-[#611717] border-[#E8DFC4] hover:bg-[#F0E9D5]'"
      :title="`Ver documentos de la gestión ${g.label}`"
    >
      Legislación {{ g.label }}
    </button>
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { useGestionStore } from '~/stores/gestion'

const emit = defineEmits(['cambio'])

const gestionStore = useGestionStore()
const { activa, gestiones } = storeToRefs(gestionStore)

const esActiva = (id) => activa.value === id

const seleccionar = (id) => {
  // No recargar si ya está activa
  if (esActiva(id)) return

  gestionStore.setGestion(id)

  // Avisa a la página para que vuelva a pedir los datos con el nuevo filtro
  emit('cambio', id)
}
</script>
