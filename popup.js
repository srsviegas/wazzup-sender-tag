function loadSavedName() {
    chrome?.storage?.local?.get(['wazzup_signature_name'], (result) => {
        if (result.wazzup_signature_name) {
            document.getElementById('nameInput').value = result?.wazzup_signature_name;
        }
    });
}

function saveName() {
    const name = document.getElementById('nameInput').value.trim();

    chrome?.storage?.local?.set({ 'wazzup_signature_name': name }, () => {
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