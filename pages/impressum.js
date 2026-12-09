import { LegalPage } from "@/components/Legal";
import { OPERATOR } from "@/utils/legal";
import { APP_NAME } from "@/utils/site";

export default function ImprintPage() {
  return (
    <LegalPage
      title="Impressum"
      sections={[
        {
          title: "Angaben gemäß § 5 DDG",
          content: (
            <p>
              {OPERATOR.name}
              <br />
              {OPERATOR.street}
              <br />
              {OPERATOR.city}
            </p>
          ),
        },
        {
          title: "Kontakt",
          content: (
            <p>
              E-Mail: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
            </p>
          ),
        },
        {
          title: "Verantwortlich für den Inhalt",
          content: (
            <p>
              {OPERATOR.name}, Anschrift wie oben. {APP_NAME} ist ein privates,
              nicht-kommerzielles Projekt.
            </p>
          ),
        },
        {
          title: "Inhalte von Nutzer*innen",
          content: (
            <p>
              Für Aktivitäten, die Nutzer*innen anlegen, sind diese selbst
              verantwortlich. Wenn dir ein rechtswidriger Inhalt auffällt,
              schreib mir bitte, ich entferne ihn umgehend.
            </p>
          ),
        },
      ]}
    />
  );
}
