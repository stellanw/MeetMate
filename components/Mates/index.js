import { useEffect, useState } from "react";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import Fuse from "fuse.js";
import { FiUserPlus, FiPlus, FiX } from "react-icons/fi";
import useAuthentication from "@/pages/api/auth/useAuthentication";
import FriendRequest from "@/components/FriendRequest";
import FriendCard from "@/components/FriendCard";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/Form";
import { Row, Stack } from "@/components/ui/Layout";
import { StatusText } from "@/components/ui/Typography";
import {
  acceptMateRequest,
  declineMateRequest,
  removeMate,
  sendMateRequest,
} from "@/utils/mateActions";

/* Content of the "Meine Mates" page: search, requests, friend list */
const fuseOptions = {
  // isCaseSensitive: false,
  // includeScore: false,
  // shouldSort: true,
  // includeMatches: false,
  // findAllMatches: false,
  // minMatchCharLength: 1,
  // location: 0,
  threshold: 0.3,
  // distance: 100,
  // useExtendedSearch: false,
  // ignoreLocation: false,
  // ignoreFieldNorm: false,
  // fieldNormWeight: 1,
  keys: ["name"],
};

export default function Mates() {
  const { authenticated, loading } = useAuthentication();
  // the live session: update() reloads friends and requests after each action
  const { data: session, update } = useSession();
  const myMates = session?.user?.friends ?? [];
  const friendRequests = session?.user?.friendRequests ?? [];
  const [sentRequests, setSentRequests] = useState([]);
  const [showRequestWindow, setShowRequestWindow] = useState(false);
  const [mates, setMates] = useState([]);
  const [fuse, setFuse] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const { data: allUser, error: error2, isLoading } = useSWR(`/api/users`);

  useEffect(() => {
    if (session && Array.isArray(allUser)) {
      // never offer yourself as a mate
      const others = allUser.filter((user) => user._id !== session.user.id);
      setFuse(new Fuse(others, fuseOptions));
    }
  }, [session, allUser]);

  async function handleMateAction(action, id) {
    if (await action(id)) await update();
  }

  function handleSearch(event) {
    const searchTerm = event.target.value.trim();
    setIsSearching(searchTerm !== "");
    if (!fuse || searchTerm === "") return;

    const searchResult = fuse.search(searchTerm);
    setMates(searchResult.map((result) => result.item));
  }

  function handleKeyPress(event) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  const toggleRequestWindow = () => {
    setShowRequestWindow(!showRequestWindow);
  };

  if (isLoading || loading) return <StatusText>Lädt …</StatusText>;
  if (!authenticated) {
    return (
      <StatusText>Bitte melde dich an, um diese Seite zu sehen.</StatusText>
    );
  }

  const isFriend = (mateId) => myMates.includes(mateId);

  const friends = (Array.isArray(allUser) ? allUser : []).filter((user) =>
    myMates.includes(user._id)
  );

  return (
    <Stack as="section" $gap="m">
      <div>
        <Row>
          <SearchField
            label="Mates suchen"
            onChange={handleSearch}
            onKeyDown={handleKeyPress}
          />
          <Button
            onClick={toggleRequestWindow}
            $square
            aria-label="Freundschaftsanfragen"
            aria-expanded={showRequestWindow}
          >
            <FiUserPlus />
          </Button>
        </Row>

        {Array.isArray(allUser) && (
          <FriendRequest
            showRequestWindow={showRequestWindow}
            friendRequestList={friendRequests}
            allUsers={allUser}
            onAccept={(id) => handleMateAction(acceptMateRequest, id)}
            onDecline={(id) => handleMateAction(declineMateRequest, id)}
          />
        )}
      </div>

      {isSearching &&
        (mates.length > 0 ? (
          <Stack as="ul" $gap="m" aria-label="Suchergebnisse">
            {mates.map((mate) => (
              <FriendCard key={mate._id} name={mate.name}>
                {isFriend(mate._id) ? (
                  <span>Mate ✓</span>
                ) : sentRequests.includes(mate._id) ? (
                  <span>Angefragt</span>
                ) : (
                  <Button
                    $square
                    $variant="confirm"
                    aria-label={`Freundschaftsanfrage an ${mate.name} senden`}
                    onClick={async () => {
                      if (await sendMateRequest(mate._id)) {
                        setSentRequests([...sentRequests, mate._id]);
                        await update(); // they may have asked you first → now mates
                      }
                    }}
                  >
                    <FiPlus />
                  </Button>
                )}
              </FriendCard>
            ))}
          </Stack>
        ) : (
          <StatusText>Niemand gefunden.</StatusText>
        ))}

      {!isSearching &&
        (friends.length > 0 ? (
          <Stack as="ul" $gap="m">
            {friends.map((user) => (
              <FriendCard key={user._id} name={user.name}>
                <Button
                  $square
                  $variant="alert"
                  aria-label={`${user.name} aus meinen Mates entfernen`}
                  onClick={() => handleMateAction(removeMate, user._id)}
                >
                  <FiX />
                </Button>
              </FriendCard>
            ))}
          </Stack>
        ) : (
          <StatusText>
            Noch keine Mates – such oben nach deinen Freund*innen.
          </StatusText>
        ))}
    </Stack>
  );
}
