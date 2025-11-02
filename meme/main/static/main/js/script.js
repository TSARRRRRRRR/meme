let currentMemeId = null;
let originalImage = null;
let currentMemeData = null;

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

document.getElementById('imageUpload').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        if (!file.type.match('image.*')) {
            showMessage('Такс, из чего мемчик сделаем?', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            showMessage('Бро, я не вытяну столько, дай полегче (до 5мб)', 'error');
            return;
        }
        
        document.getElementById('fileName').textContent = file.name;
        
        const formData = new FormData();
        formData.append('image', file);
        
        showLoading();
        
        fetch('/api/upload/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Ошибка загрузки');
            }
            return response.json();
        })
        .then(data => {
            currentMemeId = data.id;
            loadImageToCanvas(data.image_url);
            hideLoading();
            showMessage('ЕЕЕ! картинка готова!', 'success');
        })
        .catch(error => {
            // console.error('Error:', error);
            hideLoading();
            showMessage('ОЙ! Картинка упала и разбилась ' + error.message, 'error');
        });
    }
});

function loadImageToCanvas(imageUrl) {
    const canvas = document.getElementById('memeCanvas');
    const ctx = canvas.getContext('2d');
    
    originalImage = new Image();
    originalImage.crossOrigin = "Anonymous";
    originalImage.onload = function() {
        const maxWidth = 500;
        const maxHeight = 500;
        
        let width = originalImage.width;
        let height = originalImage.height;
        
        if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
        }
        if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(originalImage, 0, 0, width, height);
        drawTextOnCanvas();
    };
    originalImage.onerror = function() {
        showMessage('Я чет не вижу картинку', 'error');
    };
    originalImage.src = imageUrl;
}

function drawTextOnCanvas() {
    if (!originalImage) return;
    
    const canvas = document.getElementById('memeCanvas');
    const ctx = canvas.getContext('2d');
    
    ctx.save();
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    
    const topText = document.getElementById('topText').value;
    const bottomText = document.getElementById('bottomText').value;
    const textColor = document.getElementById('textColor').value;
    const textSize = parseInt(document.getElementById('textSize').value);
    
    const scaledTextSize = Math.max(20, textSize * (canvas.width / 500));
    
    ctx.fillStyle = textColor;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = Math.max(2, scaledTextSize / 15);
    ctx.textAlign = 'center';
    ctx.font = `bold ${scaledTextSize}px Impact, Arial, sans-serif`;
    
    if (topText) {
        ctx.textBaseline = 'top';
        const topY = 10;
        
        ctx.strokeText(topText, canvas.width / 2, topY);
        ctx.fillText(topText, canvas.width / 2, topY);
    }
    
    if (bottomText) {
        ctx.textBaseline = 'bottom';
        const bottomY = canvas.height - 10;
        
        ctx.strokeText(bottomText, canvas.width / 2, bottomY);
        ctx.fillText(bottomText, canvas.width / 2, bottomY);
    }
    
    ctx.restore();
}

function generateMeme() {
    if (!currentMemeId) {
        showMessage('Я че те из воздуха мем сделаю?!', 'error');
        return;
    }
    
    const topText = document.getElementById('topText').value;
    const bottomText = document.getElementById('bottomText').value;
    
    if (!topText && !bottomText) {
        showMessage('А чо писать не учили?', 'error');
        return;
    }
    
    showLoading();
    
    fetch('/api/generate/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({
            meme_id: currentMemeId,
            top_text: topText,
            bottom_text: bottomText,
            text_color: document.getElementById('textColor').value,
            text_size: parseInt(document.getElementById('textSize').value)
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Сорян, я мемчик потерял где-то');
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            loadImageToCanvas(data.meme_url);
            showMessage('Вот это отпад!', 'success');
            showSharePanel(data);
        } else {
            throw new Error(data.error || 'Тут что-то нечистое творится');
        }
        hideLoading();
    })
    .catch(error => {
        // console.error('Error:', error);
        hideLoading();
        showMessage('Ну тут вот как-бы: ' + error.message, 'error');
    });
}

function saveMeme() {
    const canvas = document.getElementById('memeCanvas');
    if (!canvas.width || !originalImage) {
        showMessage('А где мемас?', 'error');
        return;
    }
    
    try {
        const link = document.createElement('a');
        link.download = `meme-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showMessage('Я запомнил его!', 'success');
    } catch (error) {
        // console.error('Error saving meme:', error);
        showMessage('У меня память куринная, я забыл твой мемчик', 'error');
    }
}

function resetEditor() {
    document.getElementById('imageUpload').value = '';
    document.getElementById('fileName').textContent = '';
    document.getElementById('topText').value = '';
    document.getElementById('bottomText').value = '';
    document.getElementById('textColor').value = '#ffffff';
    document.getElementById('textSize').value = 40;
    
    const canvas = document.getElementById('memeCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = 0;
    canvas.height = 0;
    
    currentMemeId = null;
    originalImage = null;
    
    const messages = document.querySelectorAll('.error-message, .success-message');
    messages.forEach(msg => msg.remove());
}

function showMessage(text, type) {
    const oldMessages = document.querySelectorAll('.error-message, .success-message');
    oldMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
    messageDiv.textContent = text;
    
    const controlPanel = document.querySelector('.control-panel');
    controlPanel.parentNode.insertBefore(messageDiv, controlPanel);
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);
}

function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

document.getElementById('topText').addEventListener('input', drawTextOnCanvas);
document.getElementById('bottomText').addEventListener('input', drawTextOnCanvas);
document.getElementById('textColor').addEventListener('input', drawTextOnCanvas);
document.getElementById('textSize').addEventListener('input', drawTextOnCanvas);

document.addEventListener('DOMContentLoaded', function() {
    if (!document.querySelector('.error-message')) {
        const messageContainer = document.createElement('div');
        messageContainer.id = 'message-container';
        document.querySelector('.main-content').prepend(messageContainer);
    }
});

function showSharePanel(data) {
    let sharePanel = document.getElementById('share-panel');
    if (!sharePanel) {
        sharePanel = document.createElement('div');
        sharePanel.id = 'share-panel';
        sharePanel.className = 'share-panel';
        document.querySelector('.preview-section').appendChild(sharePanel);
    }
    
    sharePanel.innerHTML = `
        <h3>🎉 Мем готов!</h3>
        <div class="share-actions">
            <button onclick="shareMeme()" class="btn share-btn">
                📤 Поделиться
            </button>
            <button onclick="saveMeme()" class="btn save-gallery-btn">
                💾 Скачать мем
            </button>
        </div>
    `;
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => {
            showMessage('Ссылка на мем в буфете обмана!', 'success');
        })
        .catch(err => {
            prompt('Скопируйте эту ссылку чтобы поделиться:', text);
        });
}

function shareMeme() {
    if (!currentMemeData) return;
    const shareUrl = `${window.location.origin}/meme/${currentMemeData.meme_id}/`;
    navigator.clipboard.writeText(shareUrl);
    showMessage('Ссылка на мем в буфете обмана!', 'success');
}