async function senderName() {
    return new Promise((resolve) => {
        chrome?.storage?.local?.get(['wazzup_signature_name'], (result) => {
            const senderName = result?.wazzup_signature_name;
            resolve(senderName);
        });
    });
}

async function senderTag() {
    const name = await senderName();
    return name ? `*${name}:*` : '';
}

function setCaretEnd(input) {
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(input);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
}

function triggerInputUpdate(input, newMessage) {
    input.dispatchEvent(new Event('input', {
        bubbles: true
    }));

    input.dispatchEvent(new Event('change', { 
        bubbles: true 
    }));

    input.dispatchEvent(new InputEvent('input', { 
        bubbles: true, 
        inputType: 'insertText',
        data: newMessage 
    }));
}

function triggerEnterAfter(input, seconds) {
    setTimeout(() => {
        const enterEvent = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true
        });
        input.dispatchEvent(enterEvent);
    }, seconds);
}

async function injectSenderName(event) {
    const input = event.target;

    if (event.key === "Enter" && !event.shiftKey) {
        const message = input.innerText;
        if (!message) {
            return;
        }

        if (!message.startsWith('*')) {
            event.preventDefault();
            event.stopImmediatePropagation();
            
            const tag = await senderTag();
            const newMessage = tag ? `${tag}\n${message}` : message;

            input.innerText = newMessage;
            setCaretEnd(input);
            triggerInputUpdate(input, newMessage);
            triggerEnterAfter(input, 50);
        }
    }
}

async function updateLoadedIndicator(input) {    
    let indicator = input.closest('.chat-input')?.querySelector('.wazzup-sender-indicator') || 
                    input.parentElement?.querySelector('.wazzup-sender-indicator');
    
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'wazzup-sender-indicator';
        const container = input.closest('.chat-input') || input.parentElement;
        if (container) {
            container.style.position = 'relative';
            container.appendChild(indicator);
        }
    }
    
    const name = await senderName();
    indicator.style.cssText = `
        position: absolute;
        top: 14px;
        right: 14px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        z-index: 1;
        cursor: help;
        background-color: ${name ? '#22c55e' : '#f87171'};
        box-shadow: 0 0 4px ${name ? 'rgba(34, 197, 94, 0.5)' : 'rgba(248, 113, 113, 0.5)'};
    `;
    indicator.title = "O script de nome do remetente foi injetado corretamente.";
    if (name) {
        indicator.title += "\nSeu nome é " + name;
    } else {
        indicator.title += "\nSeu nome não está definido.";
    }
}

function setExtensionIconActive() {
    chrome.runtime.sendMessage({
        action: "setIconActive"
    });
}

function increaseActiveChats() {
    chrome.runtime.sendMessage({
        action: "increaseActiveChats"
    });
}

function waitForInput() {
    const input = document.querySelector(".chat-input-text");

    if (input) {
        if (!input.dataset.senderTagHooked) {
            input.addEventListener("keydown", injectSenderName, true);
            input.dataset.senderTagHooked = "true";

            updateLoadedIndicator(input);
            setExtensionIconActive();
            increaseActiveChats();

            chrome?.storage?.onChanged.addListener((changes, area) => {
                if (area === 'local' && 'wazzup_signature_name' in changes) {
                    updateLoadedIndicator(input);
                }
            });
        }
    }

    setTimeout(waitForInput, 1000);
}

waitForInput();
