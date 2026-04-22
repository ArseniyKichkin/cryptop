import * as React from "react";
import useChatbot from "../hooks/useChatbot";
import Markdown from "react-markdown";
import {LuBot, LuSendHorizontal, LuMessageCircleQuestion} from "react-icons/lu";
import { FaRegWindowMinimize } from "react-icons/fa";
import useChatScroll from "../hooks/useChatScroll";
import styles from "../styles/chatComponent.css";

const ChatComponent: React.FunctionComponent = () => {
  const [input, setInput] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const { messages, sendMessage } = useChatbot();
  const ref = useChatScroll(messages);

  const handleSend = () => {
    if (input.trim()) {
      sendMessage(input);
      setInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const openChat = () => {
    setIsOpen(true);
    setIsClosing(false);
  };

  const closeChat = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 300);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Кнопка для открытия чата */}
      {!isOpen && (
        <button className={styles.chatButton} onClick={openChat}>
          <span className={styles.chatButtonIcon}><LuMessageCircleQuestion size={25}/></span>
        </button>
      )}

      {/* Окно чата */}
      {isOpen && (
        <div className={isClosing ? styles.chatContainerClosing : styles.chatContainer}>
          <div className={styles.chatHeader}>
            <span>React + OpenAI Chatbot</span>
            <span className={styles.botIcon}><LuBot size={25}/></span>
            <button className={styles.closeButton} onClick={closeChat}>
              <FaRegWindowMinimize />
            </button>
          </div>
          
          <div ref={ref} className={styles.messagesArea}>
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`${styles.message} ${
                  msg.sender === "user" ? styles.userMessage : styles.aiMessage
                }`}
              >
                <div className={styles.messageText}>
                  <Markdown>{msg.text}</Markdown>
                </div>
              </div>
            ))}
          </div>
          
          <div className={styles.inputArea}>
            <input
              type="text"
              className={styles.input}
              placeholder="Ваше сообщение..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button onClick={handleSend} className={styles.sendButton}>
              <span className={styles.sendIcon}><LuSendHorizontal size={25}/></span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatComponent;