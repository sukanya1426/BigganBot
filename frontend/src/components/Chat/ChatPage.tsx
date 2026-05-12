import Header from "../Common/Header";
import Sidebar from "../Common/Sidebar";
import ConversationList from "../History/ConversationList";
import ChatWindow from "./ChatWindow";

const ChatPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="grid min-h-[calc(100vh-84px)] grid-cols-1 lg:grid-cols-[320px_1fr]">
        <Sidebar>
          <ConversationList />
        </Sidebar>
        <ChatWindow />
      </div>
    </div>
  );
};

export default ChatPage;
