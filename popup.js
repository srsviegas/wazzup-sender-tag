function loadSavedName() {
    chrome?.storage?.local?.get(['wazzup24_sender_name'], (result) => {
        if (result.wazzup24_sender_name) {
            document.getElementById('nameInput').value = result?.wazzup24_sender_name;
        }
    });
}

function saveName() {
    const name = document.getElementById('nameInput').value.trim();

    chrome?.storage?.local?.set({ 'wazzup24_sender_name': name }, () => {
        if (chrome?.runtime?.lastError) {
            console.error('Error saving name:', chrome.runtime.lastError);
        } else {
            console.log('Name saved successfully');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadSavedName();
    document.getElementById('saveButton').addEventListener('click', saveName);
});