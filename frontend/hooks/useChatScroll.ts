import { useEffect, useRef } from 'react';

interface Message {
    sender: 'user' | 'bot';
    text: string;
}

function useChatScroll(messages: Message[]): React.RefObject<HTMLDivElement> {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (ref.current) {
            ref.current.scrollTop = ref.current.scrollHeight;
        }
    }, [messages]);

    return ref;
}

export default useChatScroll;