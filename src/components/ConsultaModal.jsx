import { useState, useEffect } from 'react';
import { FaTimes, FaWhatsapp, FaEnvelope, FaPaperPlane, FaCheckCircle } from 'react-icons/fa';
import { contenido } from '../data/contenido';
import PropTypes from 'prop-types';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONFIGURACIÓN DE EMAILJS
// Completá estos datos con tu cuenta de emailjs.com
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const EMAILJS_SERVICE_ID = 'service_41lb5cw';
const EMAILJS_TEMPLATE_ID = 'template_o0nkrtt';
const EMAILJS_PUBLIC_KEY = 'Y9ZPdlVA7hhhUpPkv';

const motivosConsulta = [
  'Contabilidad general',
  'Liquidación de impuestos',
  'Liquidación de sueldos',
  'Asesoría impositiva',
  'Constitución de sociedades',
  'Auditoría',
  'Otra consulta',
];

const ConsultaModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    motivo: '',
    mensaje: '',
    website: '', // honeypot anti-spam: debe quedar vacío
  });
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  // Cerrar con Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const MENSAJE_MAX = 500;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'mensaje' && value.length > MENSAJE_MAX) return;
    setFormData({ ...formData, [name]: value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Honeypot: si un bot completó el campo oculto, simulamos éxito sin enviar
    if (formData.website) {
      setEnviado(true);
      return;
    }

    if (!formData.nombre || !formData.email || !formData.motivo || !formData.mensaje) {
      setError('Por favor completá todos los campos obligatorios.');
      return;
    }

    setEnviando(true);
    setError('');

    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            from_name: formData.nombre,
            from_email: formData.email,
            telefono: formData.telefono || 'No proporcionado',
            motivo: formData.motivo,
            mensaje: formData.mensaje,
          },
        }),
      });
      if (!res.ok) throw new Error('Error al enviar');
      setEnviado(true);
    } catch {
      setError('Hubo un error al enviar. Podés intentar de nuevo o escribirnos por email.');
    } finally {
      setEnviando(false);
    }
  };

  const handleMailto = () => {
    const subject = encodeURIComponent(`Consulta: ${formData.motivo || 'General'}`);
    const body = encodeURIComponent(
      `Nombre: ${formData.nombre}\nEmail: ${formData.email}\nTeléfono: ${formData.telefono || '-'}\nMotivo: ${formData.motivo}\n\n${formData.mensaje}`
    );
    window.open(`mailto:${contenido.estudio.email}?subject=${subject}&body=${body}`, '_blank');
  };

  const resetForm = () => {
    setFormData({ nombre: '', email: '', telefono: '', motivo: '', mensaje: '', website: '' });
    setEnviado(false);
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      onClick={handleClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consulta-modal-title"
        className="relative bg-[#F5F5F0] rounded-t-xl sm:rounded-xl shadow-2xl w-full sm:max-w-lg max-h-[95vh] sm:max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#F5F5F0] border-b border-[#E8E6DF] p-6 sticky top-0 z-10">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-[#4A5568] hover:text-[#1B2A4A] transition-colors"
          >
            <FaTimes className="text-xl" />
          </button>
          <h2 id="consulta-modal-title" className="text-2xl font-bold text-[#1B2A4A]">Hacenos tu consulta</h2>
          <p className="text-[#4A5568] mt-1 text-sm">
            Completá el formulario y te respondemos a la brevedad.
          </p>
        </div>

        {/* Contenido */}
        <div className="p-6">
          {enviado ? (
            /* Estado de éxito */
            <div className="text-center py-8">
              <FaCheckCircle className="text-5xl text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-[#1B2A4A] mb-2">
                Consulta enviada
              </h3>
              <p className="text-[#4A5568] mb-6">
                Recibimos tu mensaje. Te vamos a responder lo antes posible.
              </p>
              <button
                onClick={handleClose}
                className="bg-[#1B2A4A] hover:bg-[#2C3E65] text-white font-semibold px-8 py-3 rounded-lg transition-colors"
              >
                Cerrar
              </button>
            </div>
          ) : (
            /* Formulario */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot anti-spam (oculto para usuarios reales) */}
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] w-px h-px opacity-0"
              />

              {/* Nombre */}
              <div>
                <label htmlFor="c-nombre" className="block text-sm font-semibold text-[#1B2A4A] mb-1">
                  Nombre completo *
                </label>
                <input
                  id="c-nombre"
                  type="text"
                  name="nombre"
                  autoFocus
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Tu nombre"
                  className="w-full px-4 py-3 border border-[#E8E6DF] bg-white rounded-lg focus:border-[#1B2A4A] focus:outline-none transition-colors text-[#2B2B2B]"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="c-email" className="block text-sm font-semibold text-[#1B2A4A] mb-1">
                  Email *
                </label>
                <input
                  id="c-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="tu@email.com"
                  className="w-full px-4 py-3 border border-[#E8E6DF] bg-white rounded-lg focus:border-[#1B2A4A] focus:outline-none transition-colors text-[#2B2B2B]"
                />
              </div>

              {/* Teléfono */}
              <div>
                <label htmlFor="c-telefono" className="block text-sm font-semibold text-[#1B2A4A] mb-1">
                  Teléfono <span className="text-[#4A5568] font-normal">(opcional)</span>
                </label>
                <input
                  id="c-telefono"
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="+54 11 1234-5678"
                  className="w-full px-4 py-3 border border-[#E8E6DF] bg-white rounded-lg focus:border-[#1B2A4A] focus:outline-none transition-colors text-[#2B2B2B]"
                />
              </div>

              {/* Motivo */}
              <div>
                <label htmlFor="c-motivo" className="block text-sm font-semibold text-[#1B2A4A] mb-1">
                  Motivo de consulta *
                </label>
                <select
                  id="c-motivo"
                  name="motivo"
                  value={formData.motivo}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-[#E8E6DF] bg-white rounded-lg focus:border-[#1B2A4A] focus:outline-none transition-colors text-[#2B2B2B]"
                >
                  <option value="">Seleccioná un motivo</option>
                  {motivosConsulta.map((motivo) => (
                    <option key={motivo} value={motivo}>
                      {motivo}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mensaje */}
              <div>
                <label htmlFor="c-mensaje" className="block text-sm font-semibold text-[#1B2A4A] mb-1">
                  Tu consulta *
                </label>
                <textarea
                  id="c-mensaje"
                  name="mensaje"
                  value={formData.mensaje}
                  onChange={handleChange}
                  rows={4}
                  maxLength={MENSAJE_MAX}
                  placeholder="Contanos en qué podemos ayudarte..."
                  className="w-full px-4 py-3 border border-[#E8E6DF] bg-white rounded-lg focus:border-[#1B2A4A] focus:outline-none transition-colors resize-none text-[#2B2B2B]"
                />
                <p className="text-xs text-[#4A5568] text-right mt-1">
                  {formData.mensaje.length}/{MENSAJE_MAX} caracteres
                </p>
              </div>

              {/* Error */}
              {error && (
                <p className="text-red-500 text-sm font-medium">{error}</p>
              )}

              {/* Botón enviar */}
              <button
                type="submit"
                disabled={enviando}
                className="flex items-center justify-center space-x-2 bg-[#1B2A4A] hover:bg-[#2C3E65] text-white font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 w-full disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <FaPaperPlane />
                <span>{enviando ? 'Enviando...' : 'Enviar consulta'}</span>
              </button>

              {/* Separador */}
              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-[#E8E6DF]" />
                <span className="text-[#4A5568] text-sm">o si preferís</span>
                <div className="flex-1 h-px bg-[#E8E6DF]" />
              </div>

              {/* Opciones alternativas */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={contenido.estudio.redesSociales.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20BA5A] text-white font-semibold py-3 rounded-lg transition-colors text-sm"
                >
                  <FaWhatsapp className="text-lg" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleMailto}
                  className="flex items-center justify-center space-x-2 border-2 border-[#1B2A4A] text-[#1B2A4A] hover:bg-[#1B2A4A] hover:text-white font-semibold py-3 rounded-lg transition-colors text-sm"
                >
                  <FaEnvelope className="text-lg" />
                  <span>Email directo</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

ConsultaModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ConsultaModal;
