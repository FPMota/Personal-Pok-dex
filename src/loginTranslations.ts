import type { LanguageCode } from './i18n';

export const LOGIN_COPY: Record<LanguageCode, {
  tagline: string; save: string; welcome: string; description: string; google: string; guest: string; sponsor: string;
  signIn: string; signUp: string; signInTitle: string; signUpTitle: string; signInHint: string; signUpHint: string;
  email: string; password: string; passwordHint: string; signInSubmit: string; signUpSubmit: string; loading: string;
  localHint: string; signupConfirm: string; signupDone: string; invalid: string; unconfirmed: string; exists: string;
}> = {
  en: {
    tagline: 'Your collection, always with you', save: 'Save your progress', welcome: 'Welcome back to your Pokédex.',
    description: 'Sign in to sync catches, shinies, and notes across devices.', google: 'Continue with Google', guest: 'Continue without an account', sponsor: 'Sponsor me',
    signIn: 'Sign in', signUp: 'Create account', signInTitle: 'Sign in', signUpTitle: 'Create your account', signInHint: 'Use your email and password.',
    signUpHint: 'Create an account to save your collection in the cloud.', email: 'Email', password: 'Password', passwordHint: 'At least 6 characters',
    signInSubmit: 'Sign in with email', signUpSubmit: 'Create account', loading: 'Working…', localHint: 'Local mode is available without Supabase setup.',
    signupConfirm: 'Account created. Confirm the email we sent you, then sign in.', signupDone: 'Account created and signed in.', invalid: 'Incorrect email or password.',
    unconfirmed: 'Confirm your email before signing in.', exists: 'This email already has an account. Choose Sign in.',
  },
  'pt-PT': {
    tagline: 'A tua coleção, sempre contigo', save: 'Guarda o teu progresso', welcome: 'Bem-vindo de volta à tua Pokédex.',
    description: 'Inicia sessão para sincronizar capturas, shinies e notas entre dispositivos.', google: 'Entrar com Google', guest: 'Continuar sem conta', sponsor: 'Apoia-me',
    signIn: 'Entrar', signUp: 'Criar conta', signInTitle: 'Iniciar sessão', signUpTitle: 'Criar uma conta', signInHint: 'Usa o teu email e palavra-passe.',
    signUpHint: 'Cria uma conta para guardar a tua coleção na nuvem.', email: 'Email', password: 'Palavra-passe', passwordHint: 'Mínimo 6 caracteres',
    signInSubmit: 'Entrar com email', signUpSubmit: 'Criar conta', loading: 'A processar…', localHint: 'O modo local continua disponível sem configurar o Supabase.',
    signupConfirm: 'Conta criada. Confirma o email que te enviámos e depois inicia sessão.', signupDone: 'Conta criada e sessão iniciada.', invalid: 'Email ou palavra-passe incorretos.',
    unconfirmed: 'Confirma o teu email antes de iniciar sessão.', exists: 'Este email já tem conta. Escolhe Entrar.',
  },
  'pt-BR': {
    tagline: 'Sua coleção, sempre com você', save: 'Salve seu progresso', welcome: 'Boas-vindas de volta à sua Pokédex.',
    description: 'Entre para sincronizar capturas, shinies e notas entre dispositivos.', google: 'Continuar com Google', guest: 'Continuar sem conta', sponsor: 'Apoie o projeto',
    signIn: 'Entrar', signUp: 'Criar conta', signInTitle: 'Entrar', signUpTitle: 'Criar uma conta', signInHint: 'Use seu email e senha.',
    signUpHint: 'Crie uma conta para salvar sua coleção na nuvem.', email: 'Email', password: 'Senha', passwordHint: 'Mínimo de 6 caracteres',
    signInSubmit: 'Entrar com email', signUpSubmit: 'Criar conta', loading: 'Processando…', localHint: 'O modo local continua disponível sem configurar o Supabase.',
    signupConfirm: 'Conta criada. Confirme o email enviado e depois entre.', signupDone: 'Conta criada e sessão iniciada.', invalid: 'Email ou senha incorretos.',
    unconfirmed: 'Confirme seu email antes de entrar.', exists: 'Este email já tem uma conta. Escolha Entrar.',
  },
  es: {
    tagline: 'Tu colección, siempre contigo', save: 'Guarda tu progreso', welcome: 'Te damos la bienvenida a tu Pokédex.',
    description: 'Inicia sesión para sincronizar capturas, shinies y notas entre dispositivos.', google: 'Continuar con Google', guest: 'Continuar sin cuenta', sponsor: 'Apóyame',
    signIn: 'Iniciar sesión', signUp: 'Crear cuenta', signInTitle: 'Iniciar sesión', signUpTitle: 'Crear una cuenta', signInHint: 'Usa tu correo y contraseña.',
    signUpHint: 'Crea una cuenta para guardar tu colección en la nube.', email: 'Correo', password: 'Contraseña', passwordHint: 'Mínimo 6 caracteres',
    signInSubmit: 'Entrar con correo', signUpSubmit: 'Crear cuenta', loading: 'Procesando…', localHint: 'El modo local está disponible sin configurar Supabase.',
    signupConfirm: 'Cuenta creada. Confirma el correo que enviamos y luego inicia sesión.', signupDone: 'Cuenta creada y sesión iniciada.', invalid: 'Correo o contraseña incorrectos.',
    unconfirmed: 'Confirma tu correo antes de iniciar sesión.', exists: 'Este correo ya tiene una cuenta. Elige Iniciar sesión.',
  },
  fr: {
    tagline: 'Ta collection, toujours avec toi', save: 'Sauvegarde ta progression', welcome: 'Bienvenue dans ton Pokédex.',
    description: 'Connecte-toi pour synchroniser captures, shinies et notes entre tes appareils.', google: 'Continuer avec Google', guest: 'Continuer sans compte', sponsor: 'Soutenir le projet',
    signIn: 'Connexion', signUp: 'Créer un compte', signInTitle: 'Se connecter', signUpTitle: 'Créer un compte', signInHint: 'Utilise ton email et ton mot de passe.',
    signUpHint: 'Crée un compte pour sauvegarder ta collection dans le cloud.', email: 'Email', password: 'Mot de passe', passwordHint: '6 caractères minimum',
    signInSubmit: 'Connexion par email', signUpSubmit: 'Créer un compte', loading: 'Patiente…', localHint: 'Le mode local reste disponible sans configurer Supabase.',
    signupConfirm: 'Compte créé. Confirme l’email reçu, puis connecte-toi.', signupDone: 'Compte créé et connecté.', invalid: 'Email ou mot de passe incorrect.',
    unconfirmed: 'Confirme ton email avant de te connecter.', exists: 'Cet email a déjà un compte. Choisis Connexion.',
  },
  de: {
    tagline: 'Deine Sammlung, immer dabei', save: 'Speichere deinen Fortschritt', welcome: 'Willkommen zurück bei deinem Pokédex.',
    description: 'Melde dich an, um Fänge, Shinys und Notizen geräteübergreifend zu synchronisieren.', google: 'Mit Google fortfahren', guest: 'Ohne Konto fortfahren', sponsor: 'Projekt unterstützen',
    signIn: 'Anmelden', signUp: 'Konto erstellen', signInTitle: 'Anmelden', signUpTitle: 'Konto erstellen', signInHint: 'Verwende deine E-Mail und dein Passwort.',
    signUpHint: 'Erstelle ein Konto, um deine Sammlung in der Cloud zu speichern.', email: 'E-Mail', password: 'Passwort', passwordHint: 'Mindestens 6 Zeichen',
    signInSubmit: 'Mit E-Mail anmelden', signUpSubmit: 'Konto erstellen', loading: 'Wird verarbeitet…', localHint: 'Der lokale Modus funktioniert auch ohne Supabase.',
    signupConfirm: 'Konto erstellt. Bestätige die E-Mail und melde dich dann an.', signupDone: 'Konto erstellt und angemeldet.', invalid: 'E-Mail oder Passwort falsch.',
    unconfirmed: 'Bestätige deine E-Mail vor der Anmeldung.', exists: 'Für diese E-Mail gibt es bereits ein Konto. Wähle Anmelden.',
  },
  it: {
    tagline: 'La tua collezione, sempre con te', save: 'Salva i tuoi progressi', welcome: 'Bentornato nel tuo Pokédex.',
    description: 'Accedi per sincronizzare catture, shiny e note tra dispositivi.', google: 'Continua con Google', guest: 'Continua senza account', sponsor: 'Sostieni il progetto',
    signIn: 'Accedi', signUp: 'Crea account', signInTitle: 'Accedi', signUpTitle: 'Crea un account', signInHint: 'Usa la tua email e password.',
    signUpHint: 'Crea un account per salvare la collezione nel cloud.', email: 'Email', password: 'Password', passwordHint: 'Almeno 6 caratteri',
    signInSubmit: 'Accedi con email', signUpSubmit: 'Crea account', loading: 'Elaborazione…', localHint: 'La modalità locale è disponibile senza configurare Supabase.',
    signupConfirm: 'Account creato. Conferma l’email e poi accedi.', signupDone: 'Account creato e accesso effettuato.', invalid: 'Email o password errate.',
    unconfirmed: 'Conferma la tua email prima di accedere.', exists: 'Questa email ha già un account. Scegli Accedi.',
  },
};
