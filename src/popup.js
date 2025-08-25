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

function getActiveChats() {
    return new Promise((resolve, reject) => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.runtime.sendMessage({ action: "getActiveChats" }, (response) => {
                    if (chrome.runtime.lastError) {
                        reject(chrome.runtime.lastError);
                    } else {
                        resolve(response?.count || 0);
                    }
                });
            } else {
                resolve(0);
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadSavedName();

    const saveButton = document.getElementById('saveButton');
    saveButton.addEventListener('click', saveName);

    const infoText = document.getElementById('info');
    if (infoText) {
        getActiveChats().then(count => {
            infoText.textContent = (count > 1
                ? `${count} chats encontrados ` 
                : count === 1 
                    ? `1 chat encontrado ` 
                    : `Nenhum chat encontrado `)
                + 'nesta guia.' 
        }).catch(error => {
            console.error('Error getting active chats:', error);
            infoText.textContent = 'Erro ao obter informações dos chats.';
        });
    }
});