import { useSyncExternalStore } from 'react';
import PropTypes from 'prop-types';
import { buildMailto, getEmail } from '../lib/email';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

// Mail link that keeps the address out of the prerendered HTML: the mailto is
// built on click, and the text (when `mostrar`) is filled in once in the browser.
const EmailLink = ({ subject, mostrar = false, icono = null, children, ...rest }) => {
  const enNavegador = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  const abrir = (e) => {
    e.preventDefault();
    window.location.href = buildMailto({ subject });
  };

  return (
    <a href="/#contacto" onClick={abrir} {...rest}>
      {icono}
      {mostrar && enNavegador ? getEmail() : children}
    </a>
  );
};

EmailLink.propTypes = {
  subject: PropTypes.string,
  mostrar: PropTypes.bool,
  icono: PropTypes.node,
  children: PropTypes.node,
};

export default EmailLink;
