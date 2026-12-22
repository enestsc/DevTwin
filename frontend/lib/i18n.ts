// Keep the language codes in sync with LANGUAGES in backend/rag.py.
export const LANGUAGES = {
  en: "English",
  tr: "Türkçe",
  de: "Deutsch",
  es: "Español",
  fr: "Français",
} as const

export type Language = keyof typeof LANGUAGES

export function isLanguage(value: string | null | undefined): value is Language {
  return !!value && value in LANGUAGES
}

const en = {
  subtitle: "Ask about the CV and GitHub projects",
  history: "Recent questions",
  emptyHistory: "Your questions will appear here.",
  newChat: "New chat",
  emptyTitle: "What would you like to know?",
  emptyBody: "Answers are based on the candidate's CV and public repositories.",
  suggestions: [
    "Summarize this candidate's profile.",
    "Which projects show backend experience?",
    "Are they a good fit for an AI engineer role?",
  ],
  placeholder: "Ask a question…",
  send: "Send",
  thinking: "Reading the portfolio…",
  error: "Something went wrong. Please try again.",
  notConfigured: "The assistant is not configured yet. Check the server settings.",
  disclaimer: "DevTwin can make mistakes. Please verify important information.",
  language: "Language",
  theme: "Toggle dark mode",
  openHistory: "Show recent questions",
  close: "Close",
  copy: "Copy",
  copied: "Copied",
  retry: "Try again",
  categories: ["Profile", "Projects", "Role fit"],
}

export type Dictionary = typeof en

const tr: Dictionary = {
  subtitle: "CV ve GitHub projeleri hakkında soru sorun",
  history: "Son sorular",
  emptyHistory: "Sorularınız burada görünecek.",
  newChat: "Yeni sohbet",
  emptyTitle: "Ne öğrenmek istersiniz?",
  emptyBody: "Cevaplar adayın CV'sine ve herkese açık depolarına dayanır.",
  suggestions: [
    "Adayın profilini özetle.",
    "Hangi projeler backend deneyimi gösteriyor?",
    "AI mühendisi rolüne uygun mu?",
  ],
  placeholder: "Bir soru sorun…",
  send: "Gönder",
  thinking: "Portfolyo inceleniyor…",
  error: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
  notConfigured: "Asistan henüz yapılandırılmamış. Sunucu ayarlarını kontrol edin.",
  disclaimer: "DevTwin hata yapabilir. Önemli bilgileri doğrulayın.",
  language: "Dil",
  theme: "Koyu temayı aç/kapat",
  openHistory: "Son soruları göster",
  close: "Kapat",
  copy: "Kopyala",
  copied: "Kopyalandı",
  retry: "Tekrar dene",
  categories: ["Profil", "Projeler", "Role uygunluk"],
}

const de: Dictionary = {
  subtitle: "Fragen Sie zum Lebenslauf und zu den GitHub-Projekten",
  history: "Letzte Fragen",
  emptyHistory: "Ihre Fragen erscheinen hier.",
  newChat: "Neuer Chat",
  emptyTitle: "Was möchten Sie wissen?",
  emptyBody: "Die Antworten basieren auf dem Lebenslauf und den öffentlichen Repositories.",
  suggestions: [
    "Fasse das Profil zusammen.",
    "Welche Projekte zeigen Backend-Erfahrung?",
    "Passt das Profil zu einer Stelle als AI Engineer?",
  ],
  placeholder: "Stellen Sie eine Frage…",
  send: "Senden",
  thinking: "Portfolio wird gelesen…",
  error: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
  notConfigured: "Der Assistent ist noch nicht eingerichtet. Prüfen Sie die Servereinstellungen.",
  disclaimer: "DevTwin kann Fehler machen. Bitte prüfen Sie wichtige Angaben.",
  language: "Sprache",
  theme: "Dunkelmodus umschalten",
  openHistory: "Letzte Fragen anzeigen",
  close: "Schließen",
  copy: "Kopieren",
  copied: "Kopiert",
  retry: "Erneut versuchen",
  categories: ["Profil", "Projekte", "Eignung"],
}

const es: Dictionary = {
  subtitle: "Pregunta sobre el CV y los proyectos de GitHub",
  history: "Preguntas recientes",
  emptyHistory: "Tus preguntas aparecerán aquí.",
  newChat: "Nuevo chat",
  emptyTitle: "¿Qué quieres saber?",
  emptyBody: "Las respuestas se basan en el CV y los repositorios públicos.",
  suggestions: [
    "Resume el perfil de esta persona.",
    "¿Qué proyectos muestran experiencia en backend?",
    "¿Encaja en un puesto de ingeniería de IA?",
  ],
  placeholder: "Haz una pregunta…",
  send: "Enviar",
  thinking: "Revisando el portafolio…",
  error: "Algo salió mal. Inténtalo de nuevo.",
  notConfigured: "El asistente aún no está configurado. Revisa los ajustes del servidor.",
  disclaimer: "DevTwin puede cometer errores. Verifica la información importante.",
  language: "Idioma",
  theme: "Cambiar modo oscuro",
  openHistory: "Ver preguntas recientes",
  close: "Cerrar",
  copy: "Copiar",
  copied: "Copiado",
  retry: "Reintentar",
  categories: ["Perfil", "Proyectos", "Encaje"],
}

const fr: Dictionary = {
  subtitle: "Posez vos questions sur le CV et les projets GitHub",
  history: "Questions récentes",
  emptyHistory: "Vos questions apparaîtront ici.",
  newChat: "Nouvelle discussion",
  emptyTitle: "Que souhaitez-vous savoir ?",
  emptyBody: "Les réponses s'appuient sur le CV et les dépôts publics.",
  suggestions: [
    "Résume ce profil.",
    "Quels projets montrent une expérience backend ?",
    "Ce profil convient-il à un poste d'ingénieur IA ?",
  ],
  placeholder: "Posez une question…",
  send: "Envoyer",
  thinking: "Lecture du portfolio…",
  error: "Une erreur s'est produite. Veuillez réessayer.",
  notConfigured: "L'assistant n'est pas encore configuré. Vérifiez les réglages du serveur.",
  disclaimer: "DevTwin peut se tromper. Vérifiez les informations importantes.",
  language: "Langue",
  theme: "Activer ou désactiver le mode sombre",
  openHistory: "Afficher les questions récentes",
  close: "Fermer",
  copy: "Copier",
  copied: "Copié",
  retry: "Réessayer",
  categories: ["Profil", "Projets", "Adéquation"],
}

export const dictionaries: Record<Language, Dictionary> = { en, tr, de, es, fr }
