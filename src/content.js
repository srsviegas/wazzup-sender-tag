
const Fields = {
    WAZZUP: { 
        type: "wazzup", 
        selector: ".chat-input-text" 
    },
    LEADS: { 
        type: "leads", 
        selector: ".public-DraftEditor-content[contenteditable='true']" 
    }
}

const LocalStorageKeys = {
    Signature: 'wazzup_signature_name'
};

async function senderName() {
    return new Promise((resolve) => {
        chrome?.storage?.local?.get([LocalStorageKeys.Signature], (result) => {
            const senderName = result?.[LocalStorageKeys.Signature];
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

function triggerEnterAfter(input, ms) {
    setTimeout(() => {
        const enterEvent = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true
        });
        Object.defineProperty(enterEvent, "isSynthetic", { value: true });
        input.dispatchEvent(enterEvent);
    }, ms);
}

function clearTextViaBackspace(input, text) {
    const length = text.length || 0;
    for (let i = 0; i < length; i++) {
        const deleteEvent = new KeyboardEvent('keydown', {
            key: 'Backspace',
            code: 'Backspace',
            keyCode: 8,
            which: 8,
            bubbles: true
        });
        input.dispatchEvent(deleteEvent);
    }
}

function insertTextViaPaste(input, text) {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", text);

    const pasteEvent = new ClipboardEvent("paste", {
        clipboardData,
        bubbles: true,
        cancelable: true
    });

    input.focus();
    input.dispatchEvent(pasteEvent);
}

async function injectSenderName(event) {
    const input = event.target;

    // ignore Enter sent by triggerEnterAfter
    if (event.isSynthetic) {
        return;
    }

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

            if (input.dataset.senderTagType == "wazzup") {
                input.innerText = newMessage;
                setCaretEnd(input);
                triggerInputUpdate(input, newMessage);
            } else if (input.dataset.senderTagType == "leads") {
                clearTextViaBackspace(input, message);
                insertTextViaPaste(input, newMessage);
            }
            triggerEnterAfter(input, 50);
        }
    }
}

async function updateLoadedIndicator(input) {
    let indicator = input.parentElement?.parentElement?.querySelector('.wazzup-sender-indicator');
    
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'wazzup-sender-indicator';
        const container = input.parentElement?.parentElement;
        if (container) {
            container.style.position = 'relative';
            container.appendChild(indicator);
        }
    }
    
    const name = await senderName();
    indicator.style.cssText = `
        position: absolute;
        top: 16px;
        right: 16px;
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

function waitForInput({ type, selector }) {
    const input = document.querySelector(selector);

    if (input) {
        if (!input.dataset.senderTagHooked) {
            input.addEventListener("keydown", injectSenderName, true);
            input.dataset.senderTagHooked = "true";
            input.dataset.senderTagType = type;

            updateLoadedIndicator(input);
            setExtensionIconActive();
            increaseActiveChats();

            chrome?.storage?.onChanged.addListener((changes, area) => {
                if (area === 'local' && LocalStorageKeys.Signature in changes) {
                    updateLoadedIndicator(input);
                }
            });
        }
    }

    setTimeout(() => waitForInput({ type, selector }), 2000);
}


waitForInput(Fields.WAZZUP);  // Wazzup Chat
waitForInput(Fields.LEADS);  // Leads - Messages