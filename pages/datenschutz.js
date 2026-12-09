import { LegalPage } from "@/components/Legal";
import { DATABASE_REGION, LEGAL_LAST_UPDATED, OPERATOR } from "@/utils/legal";
import { APP_NAME } from "@/utils/site";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Datenschutz"
      sections={[
        {
          title: "Verantwortlich",
          content: (
            <p>
              {OPERATOR.name}, {OPERATOR.street}, {OPERATOR.city}, E-Mail:{" "}
              <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
            </p>
          ),
        },
        {
          title: "Welche Daten wir speichern",
          content: (
            <>
              <p>Wenn du {APP_NAME} nutzt, speichern wir:</p>
              <ul>
                <li>deinen Namen und deine E-Mail-Adresse,</li>
                <li>
                  dein Passwort, nur verschlüsselt als Hash (niemand kann es
                  lesen), wenn du dich mit E-Mail und Passwort registrierst,
                </li>
                <li>
                  beim Login mit GitHub: deinen GitHub-Namen, dein Profilbild
                  und deine GitHub-Kennung,
                </li>
                <li>
                  die Aktivitäten, die du anlegst (Name, Datum, Uhrzeit, Ort,
                  Kategorie, Beschreibung), und bei welchen du dabei bist,
                </li>
                <li>deine Mates und offene Anfragen.</li>
              </ul>
              <p>
                Deine Aktivitäten sehen nur du, deine Mates und alle, die dabei
                sind. Andere Nutzer*innen sehen deinen Namen, damit sie dich als
                Mate finden können, aber nie deine E-Mail-Adresse.
              </p>
            </>
          ),
        },
        {
          title: "Wozu und auf welcher Grundlage",
          content: (
            <p>
              Wir verarbeiten die Daten nur, damit die App funktioniert: Konto,
              Login, Aktivitäten planen und Mates finden (Art. 6 Abs. 1 lit. b
              DSGVO). Es gibt keine Werbung, kein Tracking und keine Weitergabe
              zu anderen Zwecken.
            </p>
          ),
        },
        {
          title: "Cookies",
          content: (
            <p>
              Wir setzen nur Cookies, die für den Login technisch nötig sind
              (Sitzung und Schutz vor gefälschten Anfragen). Sie werden beim
              Abmelden gelöscht oder laufen nach 30 Tagen ab. Deshalb gibt es
              keinen Cookie-Banner.
            </p>
          ),
        },
        {
          title: "Dienste, die wir nutzen",
          content: (
            <ul>
              <li>
                <strong>Vercel</strong> (Vercel Inc., USA) betreibt die Website.
                Dabei werden technisch nötige Daten wie deine IP-Adresse
                verarbeitet.
              </li>
              <li>
                <strong>MongoDB Atlas</strong> (MongoDB Inc., USA) speichert die
                Datenbank. Region: {DATABASE_REGION}.
              </li>
              <li>
                <strong>Resend</strong> (Resend Inc., USA) verschickt die E-Mails
                zum Zurücksetzen des Passworts. Dafür bekommt Resend deine
                E-Mail-Adresse.
              </li>
              <li>
                <strong>GitHub</strong> (GitHub Inc., USA), nur wenn du dich mit
                GitHub anmeldest.
              </li>
              <li>
                <strong>WeatherAPI</strong> liefert das Wetter auf der
                Startseite. Die Abfrage läuft über unseren Server, deine Daten
                werden dabei nicht übertragen.
              </li>
            </ul>
          ),
        },
        {
          title: "Wie lange",
          content: (
            <p>
              Solange du ein Konto hast. Im Profil kannst du dein Konto jederzeit
              selbst löschen. Dann entfernen wir deine Daten, deine Aktivitäten
              und deine Mates sofort.
            </p>
          ),
        },
        {
          title: "Deine Rechte",
          content: (
            <p>
              Du hast das Recht auf Auskunft, Berichtigung, Löschung,
              Einschränkung der Verarbeitung, Datenübertragbarkeit und
              Widerspruch. Schreib dafür einfach an{" "}
              <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>. Außerdem
              kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.
            </p>
          ),
        },
        {
          title: "Stand",
          content: <p>{LEGAL_LAST_UPDATED}</p>,
        },
      ]}
    />
  );
}
