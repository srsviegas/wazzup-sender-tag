const ACTIVE_ICON_PATH = "icons/active.png";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "setIconActive") {
        chrome.action.setIcon({
            path: ACTIVE_ICON_PATH,
            tabId: sender.tab.id
        });
    }
});