import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { authApi } from '../api/auth.js';
import { globalValuesApi } from '../api/global-values.js';
import Alert from '../components/Alert.jsx';
import PasswordRequirements from '../components/PasswordRequirements.jsx';
import { isValidPassword, PASSWORD_POLICY_MESSAGE } from '../lib/password.js';

const STEP_COPY = {
  1: {
    leftDescription: 'Te enviaremos un código para restablecer tu acceso',
    rightEyebrow: 'Ingresa tu correo',
  },
  2: {
    leftDescription: 'Ingresa el código de 6 dígitos enviado a tu correo',
    rightEyebrow: 'Ingresa el código',
  },
  3: {
    leftDescription: 'Escribe una nueva contraseña segura para acceder',
    rightEyebrow: 'Nueva contraseña',
  },
  4: {
    leftDescription: 'Tu contraseña se ha restablecido correctamente',
    rightEyebrow: 'Acceso restablecido',
  },
};

export default function RecuperarPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEmail = location.state?.email ?? '';

  const [logoUrl, setLogoUrl] = useState(
    () => localStorage.getItem('artextilo_logo') || '/logo-artextilo.jpeg',
  );
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState(initialEmail);
  const [codigo, setCodigo] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensajeInfo, setMensajeInfo] = useState('');
  const [expiraMinutos, setExpiraMinutos] = useState(10);
  const [segundosRestantes, setSegundosRestantes] = useState(600);

  useEffect(() => {
    globalValuesApi
      .getLogo()
      .then((res) => {
        const logo = res?.data?.logo;
        if (!logo) return;

        setLogoUrl(logo);
        localStorage.setItem('artextilo_logo', logo);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let timer;
    if (paso === 2 && segundosRestantes > 0) {
      timer = setInterval(() => {
        setSegundosRestantes((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [paso, segundosRestantes]);

  const minutos = Math.floor(segundosRestantes / 60);
  const segundos = segundosRestantes % 60;
  const tiempoFormateado = `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
  const currentCopy = STEP_COPY[paso];

  async function handleSolicitar(e) {
    e.preventDefault();
    setError('');
    setMensajeInfo('');

    if (!correo.trim()) {
      setError('Por favor ingresa tu correo electrónico.');
      return;
    }

    try {
      setCargando(true);
      const res = await authApi.solicitarRecuperacion({ correo: correo.trim() });
      const vigencia = res?.data?.expiraEnMinutos || 10;
      setExpiraMinutos(vigencia);
      setSegundosRestantes(vigencia * 60);
      setMensajeInfo(res?.message || 'Código enviado a tu correo electrónico.');
      setPaso(2);
    } catch (err) {
      setError(err?.message || 'No fue posible solicitar el código.');
    } finally {
      setCargando(false);
    }
  }

  async function handleReenviar() {
    setError('');
    setMensajeInfo('');
    try {
      setCargando(true);
      const res = await authApi.solicitarRecuperacion({ correo: correo.trim() });
      const vigencia = res?.data?.expiraEnMinutos || 10;
      setExpiraMinutos(vigencia);
      setSegundosRestantes(vigencia * 60);
      setMensajeInfo(res?.message || 'Código reenviado.');
      setCodigo('');
    } catch (err) {
      setError(err?.message || 'Error al reenviar el código.');
    } finally {
      setCargando(false);
    }
  }

  async function handleVerificar(e) {
    e.preventDefault();
    setError('');
    setMensajeInfo('');

    const cleanCodigo = codigo.trim();
    if (!cleanCodigo || cleanCodigo.length !== 6) {
      setError('Ingresa el código numérico completo de 6 dígitos.');
      return;
    }

    try {
      setCargando(true);
      await authApi.verificarCodigo({
        correo: correo.trim(),
        codigo: cleanCodigo,
      });
      setPaso(3);
    } catch (err) {
      setError(err?.message || 'Código de verificación inválido o expirado.');
    } finally {
      setCargando(false);
    }
  }

  async function handleCambiarPassword(e) {
    e.preventDefault();
    setError('');

    if (!nuevaContrasena) {
      setError('Ingresa la nueva contraseña.');
      return;
    }
    if (!isValidPassword(nuevaContrasena)) {
      setError(PASSWORD_POLICY_MESSAGE);
      return;
    }
    if (nuevaContrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    try {
      setCargando(true);
      await authApi.restablecerPassword({
        correo: correo.trim(),
        codigo: codigo.trim(),
        nueva_contrasena: nuevaContrasena,
        confirmar_contrasena: confirmarContrasena,
      });
      setPaso(4);
    } catch (err) {
      setError(err?.message || 'Error al actualizar la contraseña.');
    } finally {
      setCargando(false);
    }
  }

  function handleIrLogin() {
    navigate('/login', {
      replace: true,
      state: {
        email: correo.trim(),
        passwordChanged: paso === 4,
      },
    });
  }

  return (
    <main className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2 bg-white">
      {/* SECCIÓN IZQUIERDA: MISMO TAMAÑO Y POSICIÓN QUE LOGIN */}
      <section className="relative flex flex-col justify-between bg-black px-8 py-10 sm:px-12 md:py-16 lg:px-16 text-white min-h-[380px] md:min-h-screen">
        {/* PARTE SUPERIOR: ACCESO (mismo tamaño y posición que BIENVENIDO en Login) */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.2em] text-[#AF9241] uppercase">
            Acceso
          </h1>
        </div>

        {/* PARTE CENTRAL: LOGOTIPO, TÍTULO Y LÍNEA DIVISORIA DORADA */}
        <div className="my-auto flex flex-col items-center justify-center py-6 text-center">
          <div className="mb-6 flex h-32 w-32 sm:h-40 sm:w-40 items-center justify-center">
            <img
              src={logoUrl || '/logo-artextilo.jpeg'}
              alt="Artextilo"
              className="max-h-full max-w-full object-contain filter drop-shadow-xl"
              onError={(e) => {
                e.currentTarget.src = '/logo-artextilo.jpeg';
              }}
            />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white leading-tight">
            {paso === 4 ? (
              <>
                ¡Contraseña
                <br />
                actualizada!
              </>
            ) : (
              <>
                Recupera tu
                <br />
                contraseña
              </>
            )}
          </h2>

          {/* LÍNEA DIVISORIA DORADA */}
          <div className="mt-8 w-28 sm:w-36 border-t-2 border-[#AF9241]" />

          <p className="mt-6 max-w-md text-sm sm:text-base text-neutral-300 leading-relaxed">
            {currentCopy.leftDescription}
          </p>
        </div>

        {/* PIE DE PÁGINA IZQUIERDO */}
        <div className="pt-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Artextilo · Hilando con amor</p>
        </div>
      </section>

      {/* SECCIÓN DERECHA: FORMULARIO CON MISMO TAMAÑO Y POSICIÓN QUE LOGIN */}
      <section className="flex flex-col justify-center items-center px-6 py-12 sm:px-12 md:px-16 lg:px-20 bg-white">
        <div className="w-full max-w-md space-y-8">
          {/* TÍTULO DEL PASO CON SUBRAYADO (igual a Iniciar Sesión) */}
          <div className="text-center">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-wider text-black uppercase">
              {currentCopy.rightEyebrow}
            </h2>
            <div className="mx-auto mt-2 h-0.5 w-24 bg-black" />
          </div>

          {error && <Alert type="error">{error}</Alert>}

          {mensajeInfo && paso === 2 && !error && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              {mensajeInfo}
            </div>
          )}

          {paso === 1 && (
            <form onSubmit={handleSolicitar} className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="recuperar-correo"
                  className="block text-xs font-bold tracking-wider text-neutral-600 uppercase"
                >
                  Correo Electrónico
                </label>
                <input
                  id="recuperar-correo"
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="ejemplo@artextilo.com"
                  autoComplete="email"
                  required
                  disabled={cargando}
                  className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-100"
                />
                <p className="pt-1 text-xs text-neutral-500">
                  Recibirás un código de verificación válido por {expiraMinutos} minutos.
                </p>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-4 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cargando ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Enviando código...
                  </>
                ) : (
                  'Enviar Código'
                )}
              </button>
            </form>
          )}

          {paso === 2 && (
            <form onSubmit={handleVerificar} className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="recuperar-codigo"
                    className="block text-xs font-bold tracking-wider text-neutral-600 uppercase"
                  >
                    Código de Verificación
                  </label>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      segundosRestantes < 60
                        ? 'text-red-600 animate-pulse'
                        : 'text-neutral-500'
                    }`}
                  >
                    Expira en: {tiempoFormateado}
                  </span>
                </div>
                <input
                  id="recuperar-codigo"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  required
                  disabled={cargando}
                  className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.5em] text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-100"
                />
                <p className="pt-1 text-xs text-neutral-500">
                  Enviado a <span className="font-semibold text-neutral-700">{correo}</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={cargando || codigo.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-4 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cargando ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Verificando código...
                  </>
                ) : (
                  'Verificar Código'
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMensajeInfo('');
                    setPaso(1);
                  }}
                  disabled={cargando}
                  className="font-semibold text-neutral-600 underline underline-offset-4 hover:text-black disabled:opacity-50"
                >
                  Cambiar correo
                </button>
                <button
                  type="button"
                  onClick={handleReenviar}
                  disabled={cargando}
                  className="font-semibold text-[#AF9241] transition hover:text-[#8A7232] hover:underline disabled:opacity-50"
                >
                  Reenviar código
                </button>
              </div>
            </form>
          )}

          {paso === 3 && (
            <form onSubmit={handleCambiarPassword} className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="recuperar-nueva-password"
                  className="block text-xs font-bold tracking-wider text-neutral-600 uppercase"
                >
                  Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    id="recuperar-nueva-password"
                    type={mostrarContrasena ? 'text' : 'password'}
                    value={nuevaContrasena}
                    onChange={(e) => setNuevaContrasena(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    autoComplete="new-password"
                    required
                    disabled={cargando}
                    className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 pr-11 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-100"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarContrasena((prev) => !prev)}
                    disabled={cargando}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black transition"
                    aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {mostrarContrasena ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <PasswordRequirements password={nuevaContrasena} />

              <div className="space-y-2">
                <label
                  htmlFor="recuperar-confirmar-password"
                  className="block text-xs font-bold tracking-wider text-neutral-600 uppercase"
                >
                  Confirmar Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    id="recuperar-confirmar-password"
                    type={mostrarConfirmar ? 'text' : 'password'}
                    value={confirmarContrasena}
                    onChange={(e) => setConfirmarContrasena(e.target.value)}
                    placeholder="Repite la nueva contraseña"
                    autoComplete="new-password"
                    required
                    disabled={cargando}
                    className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 pr-11 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-100"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarConfirmar((prev) => !prev)}
                    disabled={cargando}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black transition"
                    aria-label={mostrarConfirmar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {mostrarConfirmar ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-4 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cargando ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Actualizando contraseña...
                  </>
                ) : (
                  'Cambiar Contraseña'
                )}
              </button>
            </form>
          )}

          {paso === 4 && (
            <div className="space-y-6">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <p className="text-sm leading-relaxed">
                  Tu contraseña para <strong>{correo}</strong> se ha cambiado con éxito. Ya puedes iniciar sesión con tu nueva contraseña.
                </p>
              </div>

              <button
                type="button"
                onClick={handleIrLogin}
                className="flex w-full items-center justify-center rounded-md bg-black px-4 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-neutral-800"
              >
                Iniciar Sesión
              </button>
            </div>
          )}

          {paso < 4 && (
            <div className="pt-4 text-center">
              <p className="text-xs text-neutral-500">
                ¿Recordaste tu contraseña?{' '}
                <Link
                  to="/login"
                  state={{ email: correo.trim() }}
                  className="font-semibold text-[#AF9241] transition hover:text-[#8A7232] hover:underline"
                >
                  Iniciar sesión
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
