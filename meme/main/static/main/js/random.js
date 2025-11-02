function refreshMeme() {
    window.location.href = '/random/'
}

function getMemeData() {
    const dataElement = document.getElementById('meme-data');
    return {
        id: dataElement.dataset.id,
        topText: dataElement.dataset.topText || '',
        bottomText: dataElement.dataset.bottomText || '',
        shareUrl: dataElement.dataset.shareUrl
    };
}

function shareMeme() {
    const memeData = getMemeData();
    const shareUrl = `${window.location.origin}${memeData.shareUrl}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Мабой глянь на этот мем!',
            text: `${memeData.topText} ${memeData.bottomText}`.trim(),
            url: shareUrl,
        })
        .catch((error) => {
            copyToClipboard(shareUrl);
        });
    } else {
        copyToClipboard(shareUrl);
    }
}
        
let autoRefreshInterval;
        
function startAutoRefresh() {
    autoRefreshInterval = setInterval(refreshMeme, 30000);
}
        
function stopAutoRefresh() {
    clearInterval(autoRefreshInterval);
}

function goToMemePage(memeId) {
    window.location.href = '/meme/' + memeId + '/';
}