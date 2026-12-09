import { FiCheck, FiX } from "react-icons/fi";
import FriendCard from "@/components/FriendCard";
import { Button } from "@/components/ui/Button";
import { Collapsible, Stack } from "@/components/ui/Layout";
import { SectionTitle, StatusText } from "@/components/ui/Typography";

export default function FriendRequest({
  showRequestWindow,
  friendRequestList,
  allUsers,
  onAccept,
  onDecline,
}) {
  const getUserName = (id) =>
    allUsers?.find((user) => user._id === id)?.name ?? "";

  return (
    <Collapsible open={showRequestWindow}>
      <Stack as="section" $gap="m">
        <SectionTitle>Wir wollen deine Mates sein!</SectionTitle>
        {friendRequestList.length > 0 ? (
          <Stack as="ul" $gap="m">
            {friendRequestList.map((request) => (
              <FriendCard key={request} name={getUserName(request)}>
                <Button
                  $square
                  $variant="confirm"
                  aria-label="Annehmen"
                  onClick={() => onAccept(request)}
                >
                  <FiCheck />
                </Button>
                <Button
                  $square
                  $variant="alert"
                  aria-label="Ablehnen"
                  onClick={() => onDecline(request)}
                >
                  <FiX />
                </Button>
              </FriendCard>
            ))}
          </Stack>
        ) : (
          <StatusText>Keine offenen Anfragen.</StatusText>
        )}
      </Stack>
    </Collapsible>
  );
}
