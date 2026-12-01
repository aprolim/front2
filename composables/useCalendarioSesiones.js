// composables/useCalendarioSesiones.js
//
// Carga el calendario de sesiones camarales desde el backend.
//
// Sustituye el array `sesionesMock` hardcodeado en CalendarioActividades.vue.
//
// Estados que devuelve el backend por sesión:
//   - 'solo-pdf'    → días antes: convocatoria (muestra imagen del PDF)
//   - 'en-vivo'     → el día: transmisión (muestra iframe de YouTube)
//   - 'video-pdf'   → después: grabación + PDF final
//
// Cachea la respuesta para que calendario y reproductor no pidan dos veces.

export const useCalendarioSesiones = () => {
  const config = useRuntimeConfig()
  const API_URL = (config.public.apiUrl || 'https://demoback.senado.gob.bo/api')
    .replace(/\/$/, '')

  // Se quita /api para construir URLs de archivos (/sesiones/pdfs/...)
  const API_HOST = API_URL.replace(/\/api\/?$/, '')

  const estado = useState('calendario-sesiones', () => ({
    sesiones: [],
    enVivo: null,
    cargada: false,
    cargando: false,
    error: null
  }))

  /** Convierte rutas relativas de archivos a URL absoluta del backend. */
  const resolverArchivo = (url) => {
    if (!url) return ''
    if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
    return `${API_HOST}${url.startsWith('/') ? '' : '/'}${url}`
  }

  /** Normaliza una sesión del API al formato que usa el componente. */
  const normalizar = (s) => ({
    id: s.id,
    fecha: String(s.fecha).slice(0, 10), // YYYY-MM-DD
    numeroSesion: s.numeroSesion,
    titulo: s.titulo,
    descripcion: s.descripcion || '',
    tipo: s.tipo,
    hora: s.hora || '',
    modalidad: s.modalidad || 'Salón de Sesiones',

    estado: s.estado,
    estadoLabel: s.estadoLabel,

    // URLs absolutas listas para <img> y <a>
    pdfUrl: resolverArchivo(s.pdfUrl),
    pdfNombre: s.pdfNombre || null,
    imagenUrl: resolverArchivo(s.imagenUrl),

    youtubeUrl: s.youtubeUrl,
    youtubeId: s.youtubeId,
    isLive: Boolean(s.isLive)
  })

  /**
   * Carga el calendario.
   * @param {boolean} forzar  Ignora la caché
   */
  const cargar = async (forzar = false) => {
    if (estado.value.cargando) return
    if (estado.value.cargada && !forzar) return

    estado.value.cargando = true
    estado.value.error = null

    try {
      const res = await fetch(`${API_URL}/sesiones/calendario?todos=true`)

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const json = await res.json()

      if (!json.success || !Array.isArray(json.sesiones)) {
        throw new Error(json.message || 'Respuesta inválida del servidor')
      }

      estado.value.sesiones = json.sesiones.map(normalizar)
      estado.value.enVivo = json.enVivo
        ? {
            ...json.enVivo,
            youtubeUrl: json.enVivo.youtubeUrl,
            youtubeId: json.enVivo.youtubeId
          }
        : null

      estado.value.cargada = true

      console.log(
        `📅 [Calendario] ${estado.value.sesiones.length} sesiones` +
        (estado.value.enVivo ? ` | EN VIVO: ${estado.value.enVivo.titulo}` : ' | sin transmisión')
      )
    } catch (err) {
      // No se rompe el componente: el calendario queda vacío y se avisa
      console.warn('⚠️ [Calendario] No se pudo cargar:', err?.message || err)
      estado.value.error = err?.message || 'Error desconocido'
    } finally {
      estado.value.cargando = false
    }
  }

  /**
   * Consulta solo el estado en vivo. Más ligero que recargar todo.
   * Se usa para refrescar cada 60 s sin pedir el calendario completo.
   */
  const actualizarEnVivo = async () => {
    try {
      const res = await fetch(`${API_URL}/sesiones/calendario/en-vivo`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const json = await res.json()

      const antes = estado.value.enVivo?.id || null
      const ahora = json.enVivo ? json.sesion.id : null

      estado.value.enVivo = json.enVivo
        ? {
            id: json.sesion.id,
            titulo: json.sesion.titulo,
            youtubeId: json.sesion.youtubeId,
            youtubeUrl: json.sesion.youtubeUrl,
            fecha: json.sesion.fecha
          }
        : null

      // Si cambió el estado, marcar las sesiones para que el componente
      // recalcule (el mismo dato puede venir del listado completo)
      if (antes !== ahora && estado.value.sesiones.length > 0) {
        estado.value.sesiones = estado.value.sesiones.map((s) => ({
          ...s,
          isLive: s.id === ahora
        }))
      }

      return estado.value.enVivo
    } catch (err) {
      console.warn('⚠️ [Calendario] Estado en vivo no disponible:', err?.message || err)
      return estado.value.enVivo // mantener el último conocido
    }
  }

  /** Devuelve la sesión de una fecha concreta (YYYY-MM-DD). */
  const sesionPorFecha = (fechaStr) =>
    estado.value.sesiones.find((s) => s.fecha === fechaStr) || null

  /** Todas las fechas con sesión, para pintar el calendario. */
  const fechasConSesion = computed(() =>
    new Set(estado.value.sesiones.map((s) => s.fecha))
  )

  return {
    estado,
    cargar,
    actualizarEnVivo,
    sesionPorFecha,
    fechasConSesion,
    resolverArchivo,
    cargando: computed(() => estado.value.cargando && !estado.value.cargada),
    error: computed(() => estado.value.error)
  }
}
