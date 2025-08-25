let tabInfo = {};


/* Icon updating logic */

const ACTIVE_ICON_PATH = "icons/active.png";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "setIconActive") {
        chrome.action.setIcon({
            path: ACTIVE_ICON_PATH,
            tabId: sender.tab.id
        });
    }
});


/* Number of active chats communication logic */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "increaseActiveChats") {
        if (sender.tab) {
            tabInfo[sender.tab.id] = (tabInfo[sender.tab.id] || 0) + 1;
            sendResponse({ success: true });
        }
    }
    
    if (request.action === "getActiveChats") {
        if (!sender.tab) {
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]) {
                    const count = tabInfo[tabs[0].id] || 0;
                    sendResponse({ count });
                } else {
                    sendResponse({ count: 0 });
                }
            });
            return true;
        }
    }
});