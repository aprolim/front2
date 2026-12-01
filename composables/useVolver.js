// composables/useVolver.js
//
// Botón "Volver atrás" inteligente, reutilizable en todas las páginas.
//
// Comportamiento:
//   - Si el usuario llegó desde otra página del sitio → vuelve a ESA página.
//   - Si es la primera página de la sesión (enlace directo, pestaña nueva,
//     buscador) → va al inicio, porque no hay historial al que volver.
//
// Nuxt guarda y restaura la posición del scroll al navegar hacia atrás,
// así que el usuario vuelve exactamente donde estaba.
//
// Uso en una página:
//
//   const { volver, textoVolver } = useVolver()
//
//   <button @click="volver">{{ textoVolver }}</button>

export const useVolver = (rutaAlternativa = '/') => {
  const router = useRouter()

  // Ref local (no useState): cada página decide de forma independiente.
  // En SSR vale false y se muestra "Volver al inicio" hasta hidratar.
  const puedeVolver = ref(false)

  onMounted(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      puedeVolver.value = true
    }
  })

  /**
   * Vuelve atrás si es posible; si no, a la ruta alternativa.
   * router.back() deja que Nuxt restaure la posición del scroll.
   */
  const volver = () => {
    if (typeof window === 'undefined') {
      navigateTo(rutaAlternativa)
      return
    }

    if (window.history.length > 1) {
      router.back()
    } else {
      navigateTo(rutaAlternativa)
    }
  }

  /** Texto del botón: cambia según haya historial o no. */
  const textoVolver = computed(() =>
    puedeVolver.value ? 'Volver atrás' : 'Volver al inicio'
  )

  return { volver, puedeVolver, textoVolver }
}
