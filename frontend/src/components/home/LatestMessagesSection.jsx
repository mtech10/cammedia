import { Link } from "react-router-dom";
import MessageCard from "../messages/MessageCard";
import { messages } from "../messages/messages";

export default function LatestMessagesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-brand-primary">
            Listen
          </p>
          <h2 className="mt-2 text-2xl font-bold">Latest Messages</h2>
        </div>
        <Link to="/messages" className="text-sm text-brand-primary">
          All messages
        </Link>
      </div>
      <div className="hide-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {messages.map((message) => (
          <div key={message.id} className="w-[150px] shrink-0 sm:w-[170px]">
            <MessageCard {...message} />
          </div>
        ))}
      </div>
    </section>
  );
}
