<!-- components/BotonVolver.vue -->
<!--
  Botón de "Volver" reutilizable.

  Vuelve a la página anterior (con la posición del scroll restaurada) y,
  si no hay historial, al inicio. Se coloca al final de cada página.

  Uso:
    <BotonVolver />
    <BotonVolver ruta="/comisiones-comites" textoInicio="Volver a comisiones" />
-->
<template>
  <div class="text-center mt-12">
    <button
      type="button"
      @click="volver"
      class="inline-flex items-center gap-2 text-senado-primary hover:text-senado-primary-dark transition-colors font-medium"
    >
      <Icon name="mdi:arrow-left" class="w-5 h-5" />
      {{ textoMostrado }}
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  /** Ruta a la que ir cuando no hay historial. */
  ruta: { type: String, default: '/' },
  /** Texto cuando no hay historial (por defecto "Volver al inicio"). */
  textoInicio: { type: String, default: 'Volver al inicio' }
})

const { volver: volverHook, puedeVolver } = useVolver(props.ruta)

const textoMostrado = computed(() =>
  puedeVolver.value ? 'Volver atrás' : props.textoInicio
)

const volver = () => volverHook()
</script>
