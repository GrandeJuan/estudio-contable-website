import { contenido } from '../data/contenido';

// The address is only assembled in the browser, from the separate parts in
// contenido.js, so it never appears as plain text in the published files.
export const getEmail = () => {
  const { usuario, dominio } = contenido.estudio.emailPartes;
  return [usuario, dominio].join(String.fromCharCode(64));
};

export const buildMailto = ({ subject, body } = {}) => {
  const params = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${getEmail()}${params.length ? `?${params.join('&')}` : ''}`;
};
