import { useEffect } from "react";
import { useRouter } from "next/router";
import useSWR, { useSWRConfig } from "swr";
import { FiCheck, FiPlus, FiUserMinus, FiX } from "react-icons/fi";
import PageLayout from "@/components/Layout/PageLayout";
import ProfileView from "@/components/ProfileView";
import ActivityList from "@/components/ActivityList";
import { PersonNote } from "@/components/PersonCard";
import { Button } from "@/components/ui/Button";
import { Row, Stack } from "@/components/ui/Layout";
import { SectionTitle, StatusText } from "@/components/ui/Typography";
import { MATES_KEY } from "@/utils/useMates";
import {
  acceptMateRequest,
  declineMateRequest,
  removeMate,
  sendMateRequest,
} from "@/utils/mateActions";

/* Profile of another person: details, mate status, their next activities */
export default function PersonPage() {
  const router = useRouter();
  const { id } = router.query;
  const key = id ? `/api/users/${id}` : null;
  const { data: profile, error, isLoading } = useSWR(key);
  const { mutate } = useSWRConfig();

  const isSelf = profile?.status === "self";

  // your own profile lives on /profil
  useEffect(() => {
    if (isSelf) router.replace("/profil");
  }, [isSelf, router]);

  async function handleAction(action) {
    if (await action(id)) {
      mutate(key);
      mutate(MATES_KEY);
      mutate("/api/activities");
    }
  }

  async function handleRemove() {
    const confirmed = window.confirm(
      `${profile.name} aus deinen Mates entfernen? Ihr seht dann die Aktivitäten des anderen nicht mehr.`
    );
    if (confirmed) handleAction(removeMate);
  }

  return (
    <PageLayout title="Profil" close="/mates">
      {isLoading || !id || isSelf ? (
        <StatusText>Lädt …</StatusText>
      ) : error || !profile ? (
        <StatusText>Dieses Profil gibt es nicht (mehr).</StatusText>
      ) : (
        <>
          <ProfileView profile={profile}>
            <MateAction
              status={profile.status}
              name={profile.name}
              onRequest={() => handleAction(sendMateRequest)}
              onAccept={() => handleAction(acceptMateRequest)}
              onDecline={() => handleAction(declineMateRequest)}
              onRemove={handleRemove}
            />
          </ProfileView>

          <Stack as="section" $gap="s">
            <SectionTitle>Als Nächstes geplant</SectionTitle>
            <ActivityList
              activities={profile.activities}
              label={`Aktivitäten von ${profile.name}`}
              emptyText={
                profile.status === "mate"
                  ? `${profile.name} hat gerade nichts geplant.`
                  : "Die Aktivitäten siehst du, sobald ihr Mates seid."
              }
            />
          </Stack>
        </>
      )}
    </PageLayout>
  );
}

function MateAction({ status, name, onRequest, onAccept, onDecline, onRemove }) {
  if (status === "incoming") {
    return (
      <Stack $gap="s" $center>
        <PersonNote>{name} will dein Mate sein</PersonNote>
        <Row $justify="center">
          <Button $variant="confirm" onClick={onAccept}>
            Annehmen <FiCheck />
          </Button>
          <Button $variant="alert" onClick={onDecline}>
            Ablehnen <FiX />
          </Button>
        </Row>
      </Stack>
    );
  }
  if (status === "outgoing") {
    return <PersonNote>Anfrage gesendet – wartet auf Antwort</PersonNote>;
  }
  if (status === "mate") {
    return (
      <Row $justify="center">
        <Button onClick={onRemove}>
          Mate entfernen <FiUserMinus />
        </Button>
      </Row>
    );
  }
  return (
    <Button $variant="confirm" $wide onClick={onRequest}>
      Als Mate anfragen <FiPlus />
    </Button>
  );
}
