import { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import Fuse from "fuse.js";
import { FiCheck, FiPlus, FiX } from "react-icons/fi";
import PersonCard, { PersonNote } from "@/components/PersonCard";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/Form";
import { Stack } from "@/components/ui/Layout";
import { SectionTitle, StatusText } from "@/components/ui/Typography";
import useMates, { MATES_KEY } from "@/utils/useMates";
import {
  acceptMateRequest,
  declineMateRequest,
  sendMateRequest,
} from "@/utils/mateActions";

/*
 * Content of the "Meine Mates" page, top to bottom:
 *   Anfragen     people who want to be your mates (only when there are any)
 *   Meine Mates  your mates
 *   Vorschläge   everyone else on MeetMate (requested ones marked)
 * The search filters all lists at once.
 */
export default function Mates() {
  const { data, error, isLoading } = useMates();
  const { mutate } = useSWRConfig();
  const [searchTerm, setSearchTerm] = useState("");

  const lists = useMemo(() => filterLists(data, searchTerm), [data, searchTerm]);

  async function handleAction(action, id) {
    if (await action(id)) {
      mutate(MATES_KEY);
      mutate("/api/activities"); // a new mate brings new activities
    }
  }

  if (isLoading) return <StatusText>Lädt …</StatusText>;
  if (error || !data) {
    return <StatusText>Mates konnten nicht geladen werden.</StatusText>;
  }

  const suggestions = [
    ...lists.outgoing.map((person) => ({ ...person, requested: true })),
    ...lists.suggestions,
  ].sort((a, b) => a.name.localeCompare(b.name, "de"));
  const nothingFound =
    searchTerm && lists.incoming.length + lists.mates.length + suggestions.length === 0;

  return (
    <Stack as="section" $gap="l">
      <SearchField
        label="Personen suchen"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
      />

      {nothingFound && <StatusText>Niemand gefunden.</StatusText>}

      {lists.incoming.length > 0 && (
        <PersonList title="Wollen deine Mates sein">
          {lists.incoming.map((person) => (
            <PersonCard key={person._id} person={person}>
              <Button
                $square
                $variant="confirm"
                aria-label={`Anfrage von ${person.name} annehmen`}
                onClick={() => handleAction(acceptMateRequest, person._id)}
              >
                <FiCheck />
              </Button>
              <Button
                $square
                $variant="alert"
                aria-label={`Anfrage von ${person.name} ablehnen`}
                onClick={() => handleAction(declineMateRequest, person._id)}
              >
                <FiX />
              </Button>
            </PersonCard>
          ))}
        </PersonList>
      )}

      {lists.mates.length > 0 ? (
        <PersonList title="Meine Mates">
          {lists.mates.map((person) => (
            <PersonCard key={person._id} person={person}>
              <PersonNote>Mate</PersonNote>
            </PersonCard>
          ))}
        </PersonList>
      ) : (
        !searchTerm && (
          <StatusText>Noch keine Mates – frag unten bei den Vorschlägen an.</StatusText>
        )
      )}

      {suggestions.length > 0 && (
        <PersonList title="Vorschläge">
          {suggestions.map((person) => (
            <PersonCard key={person._id} person={person}>
              {person.requested ? (
                <PersonNote>Angefragt</PersonNote>
              ) : (
                <Button
                  $square
                  $variant="confirm"
                  aria-label={`${person.name} als Mate anfragen`}
                  onClick={() => handleAction(sendMateRequest, person._id)}
                >
                  <FiPlus />
                </Button>
              )}
            </PersonCard>
          ))}
        </PersonList>
      )}
    </Stack>
  );
}

function PersonList({ title, children }) {
  return (
    <Stack as="section" $gap="s" aria-label={title}>
      <SectionTitle>{title}</SectionTitle>
      <Stack as="ul" $gap="m">
        {children}
      </Stack>
    </Stack>
  );
}

const EMPTY = { mates: [], incoming: [], outgoing: [], suggestions: [] };

function filterLists(data, searchTerm) {
  if (!data) return EMPTY;
  const term = searchTerm.trim();
  if (!term) return data;

  const filter = (people) =>
    new Fuse(people, { keys: ["name"], threshold: 0.3 })
      .search(term)
      .map((result) => result.item);
  return Object.fromEntries(
    Object.entries(EMPTY).map(([key]) => [key, filter(data[key] ?? [])])
  );
}
