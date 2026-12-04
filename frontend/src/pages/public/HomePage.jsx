import { useOutletContext } from "react-router-dom";
import ContinueListeningSection from "../../components/home/ContinueListeningSection";
import FeaturedMessageSection from "../../components/home/FeaturedMessageSection";
import GreetingSection from "../../components/home/GreetingSection";
import LatestMessagesSection from "../../components/home/LatestMessagesSection";
import LiveMinistrySection from "../../components/home/LiveMinistrySection";
import LocationSection from "../../components/home/LocationSection";
import MessageSearchSection from "../../components/home/MessageSearchSection";
import QuickAccessSection from "../../components/home/QuickAccessSection";
import WatchLiveSection from "../../components/home/WatchLiveSection";

export default function HomePage() {
  const { setModal, siteConfig } = useOutletContext();

  return (
    <main className="pb-18">
      <GreetingSection />
      <ContinueListeningSection />
      <FeaturedMessageSection />
      <MessageSearchSection />
      <LatestMessagesSection />
      <LiveMinistrySection />
      <QuickAccessSection setModal={setModal} telegramUrl={siteConfig.social.telegram} />
      <WatchLiveSection />
      <LocationSection />
    </main>
  );
}
