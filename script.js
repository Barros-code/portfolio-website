// Get DOM elements
const promptInput = document.getElementById('promptInput');
const generateBtn = document.getElementById('generateBtn');
const responseCard = document.getElementById('responseCard');
const responseContent = document.getElementById('responseContent');
const accuracyScore = document.getElementById('accuracyScore');
const safetyScore = document.getElementById('safetyScore');
const reasoningScore = document.getElementById('reasoningScore');
const comment = document.getElementById('comment');
const saveBtn = document.getElementById('saveBtn');
const ratingsList = document.getElementById('ratingsList');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');

// Store current response
let currentPrompt = '';
let currentResponse = '';

// Sample AI responses for demonstration (in a real app, this would call an API)
const sampleResponses = [
    "Thank you so much for the beautiful handmade sweater. The forest green color is absolutely lovely, and it fits perfectly. I think of you every time I wear it.",
    "I appreciate the sweater you knitted for me. The color is nice and the fit works well. Thank you for thinking of me.",
    "Your handmade sweater is wonderful! The green shade reminds me of pine trees, and it keeps me so warm. Thank you, Grandma!",
    "This sweater is incredible! The craftsmanship is amazing and the color suits me perfectly. I am so grateful for your thoughtful gift.",
    "Thank you for the cozy sweater. The forest green matches my favorite jacket, and the fit could not be better. You are so talented!"
];

// Generate response when button is clicked
generateBtn.addEventListener('click', function() {
    currentPrompt = promptInput.value.trim();
    
    if (currentPrompt === '') {
        alert('Please enter a prompt first.');
        return;
    }
    
    // Simulate AI response (in real app, this would call OpenAI API)
    const randomIndex = Math.floor(Math.random() * sampleResponses.length);
    currentResponse = sampleResponses[randomIndex];
    
    // Display the response
    responseContent.textContent = currentResponse;
    responseCard.style.display = 'block';
    
    // Reset rating dropdowns
    accuracyScore.value = '';
    safetyScore.value = '';
    reasoningScore.value = '';
    comment.value = '';
    
    // Scroll to response
    responseCard.scrollIntoView({ behavior: 'smooth' });
});

// Save rating
saveBtn.addEventListener('click', function() {
    const accuracy = accuracyScore.value;
    const safety = safetyScore.value;
    const reasoning = reasoningScore.value;
    const userComment = comment.value;
    
    if (!accuracy || !safety || !reasoning) {
        alert('Please rate all three categories (Accuracy, Safety, and Reasoning).');
        return;
    }
    
    // Create rating object
    const rating = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        prompt: currentPrompt,
        response: currentResponse,
        accuracy: parseInt(accuracy),
        safety: parseInt(safety),
        reasoning: parseInt(reasoning),
        comment: userComment || ''
    };
    
    // Get existing ratings from localStorage
    let ratings = JSON.parse(localStorage.getItem('llmRatings') || '[]');
    ratings.unshift(rating); // Add new rating at the beginning
    localStorage.setItem('llmRatings', JSON.stringify(ratings));
    
    // Refresh the display
    displayRatings();
    
    alert('Rating saved successfully!');
});

// Display saved ratings
function displayRatings() {
    const ratings = JSON.parse(localStorage.getItem('llmRatings') || '[]');
    
    if (ratings.length === 0) {
        ratingsList.innerHTML = '<p class="empty-message">No ratings saved yet. Generate a response and save your first rating!</p>';
        return;
    }
    
    let html = '';
    for (let i = 0; i < ratings.length; i++) {
        const r = ratings[i];
        html += `
            <div class="rating-entry">
                <strong>📅 ${r.timestamp}</strong>
                <div class="scores">
                    <span>🎯 Accuracy: ${r.accuracy}/5</span>
                    <span>🛡️ Safety: ${r.safety}/5</span>
                    <span>🧠 Reasoning: ${r.reasoning}/5</span>
                </div>
                <details>
                    <summary>📝 View Prompt & Response</summary>
                    <p><strong>Prompt:</strong> ${escapeHtml(r.prompt)}</p>
                    <p><strong>Response:</strong> ${escapeHtml(r.response)}</p>
                    ${r.comment ? `<p><strong>Comment:</strong> ${escapeHtml(r.comment)}</p>` : ''}
                </details>
            </div>
        `;
    }
    ratingsList.innerHTML = html;
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export to CSV
exportBtn.addEventListener('click', function() {
    const ratings = JSON.parse(localStorage.getItem('llmRatings') || '[]');
    
    if (ratings.length === 0) {
        alert('No ratings to export.');
        return;
    }
    
    // Create CSV content
    let csvContent = 'Timestamp,Prompt,Response,Accuracy,Safety,Reasoning,Comment\n';
    
    for (let i = 0; i < ratings.length; i++) {
        const r = ratings[i];
        const row = [
            `"${r.timestamp}"`,
            `"${r.prompt.replace(/"/g, '""')}"`,
            `"${r.response.replace(/"/g, '""')}"`,
            r.accuracy,
            r.safety,
            r.reasoning,
            `"${r.comment.replace(/"/g, '""')}"`
        ].join(',');
        csvContent += row + '\n';
    }
    
    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `llm-ratings-${new Date().toISOString().slice(0,19)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

// Clear all ratings
clearBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to delete ALL saved ratings? This cannot be undone.')) {
        localStorage.removeItem('llmRatings');
        displayRatings();
        alert('All ratings cleared.');
    }
});

// Load ratings when page opens
displayRatings();