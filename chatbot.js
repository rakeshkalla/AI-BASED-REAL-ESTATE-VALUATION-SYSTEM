document.addEventListener('DOMContentLoaded', () => {
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const voiceBtn = document.getElementById('voice-btn');
const voiceResponse = document.getElementById('voice-response');
const voiceAudio = document.getElementById('voice-audio');
const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const menuBtn = document.getElementById('menu-btn');
    const newChatBtn = document.getElementById('new-chat-btn');
    const chatHistory = document.getElementById('chat-history');
    
// PASTE YOUR N8N PRODUCTION WEBHOOK URL HERE
const N8N_WEBHOOK_URL = 'https://dhaanish.app.n8n.cloud/webhook/d22c99cc-a257-4c69-9419-34bb82a14026';

// Voice Assistant Webhook URL - Using the dedicated voice agent webhook
const VOICE_WEBHOOK_URL = 'https://dhaanish.app.n8n.cloud/webhook-test/4fe15a31-6365-4b96-a3d5-3b02bbe3d31a';

// Chat management
    let currentChatId = 'current';
    let chatSessions = JSON.parse(localStorage.getItem('chatSessions')) || {};
    let messageHistory = JSON.parse(localStorage.getItem('messageHistory')) || {};
    let saveTimeout = null;
    let isUpdatingHistory = false;
    
// Email collection variables
let emailCollected = false;
let pendingPropertyName = null;

// Voice recording variables
let mediaRecorder = null;
let audioChunks = [];
let isRecording = false;
let stream = null;
let recordingTimeout = null;

// Initialize chat history
    initializeChatHistory();
    
    // Initialize email collection
    initializeEmailCollection();
    
    // Sidebar toggle functionality
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });
    
    menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });
    
    // New chat functionality
    newChatBtn.addEventListener('click', () => {
        createNewChat();
    });

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        sendMessage();
    }
});

// Voice button event listener - navigate to voice assistant page
voiceBtn.addEventListener('click', () => {
    window.location.href = 'voice-assistant.html';
});

// Clean up recording when page is unloaded
window.addEventListener('beforeunload', () => {
    if (isRecording) {
        stopRecording();
    }
});

// Test webhook connectivity on page load
testWebhookConnectivity();

// --- Chat Management Functions ---
    function initializeChatHistory() {
        // Clean up duplicate messages from existing chats
        cleanupDuplicateMessages();
        
        // Limit messages per chat to 15 for all existing chats
        Object.keys(messageHistory).forEach(chatId => {
            limitMessagesPerChat(chatId, 15);
        });
        
        // Clean up old sessions (keep only last 50 chats)
        cleanupOldSessions();
        
        // Load existing chat sessions
        const sortedSessions = Object.keys(chatSessions)
            .filter(chatId => chatId !== 'current')
            .sort((a, b) => {
                const timeA = new Date(chatSessions[a].lastMessage || chatSessions[a].timestamp);
                const timeB = new Date(chatSessions[b].lastMessage || chatSessions[b].timestamp);
                return timeB - timeA; // Most recent first
            });
        
        sortedSessions.forEach(chatId => {
            addChatToHistory(chatId, chatSessions[chatId]);
        });
        
        // Load current chat messages if they exist
        if (messageHistory[currentChatId]) {
            loadChatMessages(currentChatId);
        }
    }
    
    function createNewChat() {
        // Save current chat if it has messages
        if (messageHistory[currentChatId] && messageHistory[currentChatId].length > 1) {
            const chatTitle = generateChatTitle(messageHistory[currentChatId]);
            chatSessions[currentChatId] = {
                title: chatTitle,
                timestamp: new Date().toISOString(),
                lastMessage: new Date().toISOString()
            };
        }
        
        // Create new chat
        const newChatId = 'chat_' + Date.now();
        currentChatId = newChatId;
        messageHistory[currentChatId] = [];
        chatSessions[currentChatId] = {
            title: 'New Chat',
            timestamp: new Date().toISOString(),
            lastMessage: new Date().toISOString()
        };
        
        // Clear chat box and add welcome message
        chatBox.innerHTML = '';
        displayMessage("Hello! I'm PropPanda. How can I help you find a property today?", 'bot');
        
        // Update sidebar
        updateChatHistory();
        saveToLocalStorage();
    }
    
    function addChatToHistory(chatId, chatData) {
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-history-item';
        chatItem.setAttribute('data-chat-id', chatId);
        
        const title = document.createElement('span');
        title.className = 'chat-title';
        title.textContent = chatData.title;
        
        const time = document.createElement('span');
        time.className = 'chat-time';
        time.textContent = formatTime(chatData.lastMessage);
        
        chatItem.appendChild(title);
        chatItem.appendChild(time);
        
        chatItem.addEventListener('click', () => {
            switchToChat(chatId);
        });
        
        chatHistory.appendChild(chatItem);
    }
    
    function updateChatHistory() {
        if (isUpdatingHistory) return; // Prevent multiple simultaneous updates
        isUpdatingHistory = true;
        
        // Clear existing history items (except current)
        const existingItems = chatHistory.querySelectorAll('.chat-history-item');
        existingItems.forEach(item => {
            const chatId = item.getAttribute('data-chat-id');
            if (chatId !== 'current') {
                item.remove();
            }
        });
        
        // Add all chat sessions in sorted order
        const sortedSessions = Object.keys(chatSessions)
            .filter(chatId => chatId !== 'current')
            .sort((a, b) => {
                const timeA = new Date(chatSessions[a].lastMessage || chatSessions[a].timestamp);
                const timeB = new Date(chatSessions[b].lastMessage || chatSessions[b].timestamp);
                return timeB - timeA; // Most recent first
            });
        
        sortedSessions.forEach(chatId => {
            addChatToHistory(chatId, chatSessions[chatId]);
        });
        
        // Update active state
        updateActiveChatState();
        
        isUpdatingHistory = false;
    }
    
    function updateActiveChatState() {
        document.querySelectorAll('.chat-history-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const currentItem = document.querySelector(`[data-chat-id="${currentChatId}"]`);
        if (currentItem) {
            currentItem.classList.add('active');
        }
    }
    
    function switchToChat(chatId) {
        // Save current chat
        if (messageHistory[currentChatId] && messageHistory[currentChatId].length > 1) {
            const chatTitle = generateChatTitle(messageHistory[currentChatId]);
            chatSessions[currentChatId] = {
                title: chatTitle,
                timestamp: chatSessions[currentChatId]?.timestamp || new Date().toISOString(),
                lastMessage: new Date().toISOString()
            };
        }
        
        // Switch to selected chat
        currentChatId = chatId;
        loadChatMessages(chatId);
        updateActiveChatState(); // Only update active state, not full history
        saveToLocalStorage();
    }
    
    function loadChatMessages(chatId) {
        chatBox.innerHTML = '';
        if (messageHistory[chatId]) {
            messageHistory[chatId].forEach(msg => {
                if (msg.content === 'PROPERTY_CARD' && msg.propertyData) {
                    displayPropertyCardOnly(msg.propertyData); // Don't save to history
                } else {
                    displayMessageOnly(msg.content, msg.sender); // Don't save to history
                }
            });
        } else {
            displayMessage("Hello! I'm PropPanda. How can I help you find a property today?", 'bot');
        }
    }
    
    function generateChatTitle(messages) {
        // Find the first user message to use as title
        const firstUserMessage = messages.find(msg => msg.sender === 'user');
        if (firstUserMessage) {
            const title = firstUserMessage.content.substring(0, 30);
            return title.length < firstUserMessage.content.length ? title + '...' : title;
        }
        return 'New Chat';
    }
    
    function formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        
        if (diffInHours < 1) {
            return 'Just now';
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)}h ago`;
        } else if (diffInHours < 168) { // 7 days
            return `${Math.floor(diffInHours / 24)}d ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
    
    function saveToLocalStorage() {
        // Debounce localStorage saves to prevent excessive writes
        if (saveTimeout) {
            clearTimeout(saveTimeout);
        }
        
        saveTimeout = setTimeout(() => {
            try {
                localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
                localStorage.setItem('messageHistory', JSON.stringify(messageHistory));
            } catch (error) {
                console.warn('Failed to save to localStorage:', error);
                // If localStorage is full, clean up old data
                cleanupOldSessions();
            }
        }, 500); // Save after 500ms of inactivity
    }
    
    function cleanupOldSessions() {
        const maxSessions = 50;
        const sessions = Object.keys(chatSessions)
            .filter(chatId => chatId !== 'current')
            .sort((a, b) => {
                const timeA = new Date(chatSessions[a].lastMessage || chatSessions[a].timestamp);
                const timeB = new Date(chatSessions[b].lastMessage || chatSessions[b].timestamp);
                return timeA - timeB; // Oldest first
            });
        
        // Remove oldest sessions if we exceed the limit
        if (sessions.length > maxSessions) {
            const toRemove = sessions.slice(0, sessions.length - maxSessions);
            toRemove.forEach(chatId => {
                delete chatSessions[chatId];
                delete messageHistory[chatId];
            });
        }
    }
    
    function cleanupDuplicateMessages() {
        // Clean up duplicate messages in all chat sessions
        Object.keys(messageHistory).forEach(chatId => {
            const messages = messageHistory[chatId];
            if (!messages || messages.length === 0) return;
            
            // Remove duplicates based on content and timestamp
            const uniqueMessages = [];
            const seen = new Set();
            
            messages.forEach(msg => {
                const key = `${msg.content}-${msg.sender}-${msg.timestamp}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    uniqueMessages.push(msg);
                }
            });
            
            // If we removed duplicates, update the history
            if (uniqueMessages.length !== messages.length) {
                console.log(`Cleaned up ${messages.length - uniqueMessages.length} duplicate messages from chat ${chatId}`);
                messageHistory[chatId] = uniqueMessages;
            }
        });
        
        // Save cleaned data
        if (Object.keys(messageHistory).some(chatId => messageHistory[chatId].length > 0)) {
            localStorage.setItem('messageHistory', JSON.stringify(messageHistory));
        }
    }
    
    function limitMessagesPerChat(chatId, maxMessages = 15) {
        if (!messageHistory[chatId] || messageHistory[chatId].length <= maxMessages) {
            return; // No need to trim
        }
        
        const messages = messageHistory[chatId];
        const originalLength = messages.length;
        
        // Keep only the most recent messages (last maxMessages)
        messageHistory[chatId] = messages.slice(-maxMessages);
        
        console.log(`Limited messages in chat ${chatId} from ${originalLength} to ${messageHistory[chatId].length} messages`);
    }
    
    // --- Helper function to display simple text messages ---
    function displayMessage(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
        const p = document.createElement('p');
        p.textContent = message;
        messageDiv.appendChild(p);
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        
        // Save message to history
        if (!messageHistory[currentChatId]) {
            messageHistory[currentChatId] = [];
        }
        messageHistory[currentChatId].push({
            content: message,
            sender: sender,
            timestamp: new Date().toISOString()
        });
        
        // Limit messages per chat to 15
        limitMessagesPerChat(currentChatId, 15);
        
        // Update chat session
        if (chatSessions[currentChatId]) {
            chatSessions[currentChatId].lastMessage = new Date().toISOString();
        }
        
        saveToLocalStorage();
    }
    
    // --- Helper function to display messages WITHOUT saving to history (for loading existing chats) ---
    function displayMessageOnly(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
        const p = document.createElement('p');
        p.textContent = message;
        messageDiv.appendChild(p);
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        // Note: This function does NOT save to history to prevent duplication
    }

    // --- NEW: Helper function to display property cards ---
    function displayPropertyCard(propertyData) {
        const card = document.createElement('div');
        card.className = 'property-card';

        // Add Image
        if (propertyData.image_url) {
            const img = document.createElement('img');
            img.src = propertyData.image_url;
            img.className = 'property-image';
            card.appendChild(img);
        }

        // Add Details
        const details = document.createElement('div');
        details.className = 'property-details';
        
        const name = document.createElement('h3');
        name.textContent = propertyData['Condo Name'] || 'Property Listing';
        details.appendChild(name);

        const price = document.createElement('p');
        price.textContent = `Price: SGD ${propertyData['Rental Price (SGD/month)']}/month`;
        details.appendChild(price);
        
        const mrt = document.createElement('p');
        mrt.textContent = `Nearest MRT: ${propertyData['Nearest MRT']}`;
        details.appendChild(mrt);

        // Add Schedule Viewing Button
        const scheduleBtn = document.createElement('button');
        scheduleBtn.textContent = 'Schedule Viewing';
        scheduleBtn.className = 'schedule-viewing-btn';
        scheduleBtn.style.cssText = `
            background-color: #10a37f;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            margin-top: 8px;
            transition: background-color 0.2s;
        `;
        scheduleBtn.addEventListener('mouseenter', () => {
            scheduleBtn.style.backgroundColor = '#0d8f6f';
        });
        scheduleBtn.addEventListener('mouseleave', () => {
            scheduleBtn.style.backgroundColor = '#10a37f';
        });
        scheduleBtn.addEventListener('click', () => {
            scheduleViewing(propertyData['Condo Name'] || 'Property Listing');
        });
        details.appendChild(scheduleBtn);

        card.appendChild(details);
        chatBox.appendChild(card);
        chatBox.scrollTop = chatBox.scrollHeight;
        
        // Save property card to history
        if (!messageHistory[currentChatId]) {
            messageHistory[currentChatId] = [];
        }
        messageHistory[currentChatId].push({
            content: 'PROPERTY_CARD',
            sender: 'bot',
            timestamp: new Date().toISOString(),
            propertyData: propertyData
        });
        
        // Limit messages per chat to 15
        limitMessagesPerChat(currentChatId, 15);
        
        saveToLocalStorage();
    }
    
    // --- Helper function to display property cards WITHOUT saving to history (for loading existing chats) ---
    function displayPropertyCardOnly(propertyData) {
        const card = document.createElement('div');
        card.className = 'property-card';

        // Add Image
        if (propertyData.image_url) {
            const img = document.createElement('img');
            img.src = propertyData.image_url;
            img.className = 'property-image';
            card.appendChild(img);
        }

        // Add Details
        const details = document.createElement('div');
        details.className = 'property-details';
        
        const name = document.createElement('h3');
        name.textContent = propertyData['Condo Name'] || 'Property Listing';
        details.appendChild(name);

        const price = document.createElement('p');
        price.textContent = `Price: SGD ${propertyData['Rental Price (SGD/month)']}/month`;
        details.appendChild(price);
        
        const mrt = document.createElement('p');
        mrt.textContent = `Nearest MRT: ${propertyData['Nearest MRT']}`;
        details.appendChild(mrt);

        // Add Schedule Viewing Button
        const scheduleBtn = document.createElement('button');
        scheduleBtn.textContent = 'Schedule Viewing';
        scheduleBtn.className = 'schedule-viewing-btn';
        scheduleBtn.style.cssText = `
            background-color: #10a37f;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            margin-top: 8px;
            transition: background-color 0.2s;
        `;
        scheduleBtn.addEventListener('mouseenter', () => {
            scheduleBtn.style.backgroundColor = '#0d8f6f';
        });
        scheduleBtn.addEventListener('mouseleave', () => {
            scheduleBtn.style.backgroundColor = '#10a37f';
        });
        scheduleBtn.addEventListener('click', () => {
            scheduleViewing(propertyData['Condo Name'] || 'Property Listing');
        });
        details.appendChild(scheduleBtn);

        card.appendChild(details);
        chatBox.appendChild(card);
        chatBox.scrollTop = chatBox.scrollHeight;
        // Note: This function does NOT save to history to prevent duplication
    }
    
    // --- Email Collection Functions ---
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function showEmailCollection() {
        const emailCollection = document.getElementById('email-collection');
        if (emailCollection && !emailCollected) {
            emailCollection.style.display = 'block';
            // Scroll to email collection
            emailCollection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
    
    function hideEmailCollection() {
        const emailCollection = document.getElementById('email-collection');
        if (emailCollection) {
            emailCollection.style.display = 'none';
        }
    }
    
    function showEmailError(message) {
        const errorDiv = document.getElementById('email-error');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            errorDiv.className = 'email-error';
        }
    }
    
    function showEmailSuccess(message) {
        const errorDiv = document.getElementById('email-error');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            errorDiv.className = 'email-success';
        }
    }
    
    function hideEmailError() {
        const errorDiv = document.getElementById('email-error');
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }
    
    async function sendEmailToWorkflow(email, propertyName = null) {
        try {
            const emailData = {
                message: 'EMAIL_COLLECTED',
                email: email,
                chatId: currentChatId,
                propertyName: propertyName,
                timestamp: new Date().toISOString()
            };
            
            const response = await fetch(N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(emailData),
                mode: 'cors'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            
            return true;
        } catch (error) {
            console.error('Error sending email to n8n:', error);
            return false;
        }
    }
    
    function scheduleViewing(propertyName) {
        pendingPropertyName = propertyName;
        if (!emailCollected) {
            showEmailCollection();
            displayMessage(`Great choice! To schedule a viewing for "${propertyName}", please provide your email address.`, 'bot');
        } else {
            displayMessage(`I'll help you schedule a viewing for "${propertyName}". Please check your email for next steps!`, 'bot');
        }
    }
    
    function initializeEmailCollection() {
        const submitEmailBtn = document.getElementById('submit-email');
        const skipEmailBtn = document.getElementById('skip-email');
        const userEmailInput = document.getElementById('user-email');
        
        if (submitEmailBtn) {
            submitEmailBtn.addEventListener('click', async () => {
                const email = userEmailInput.value.trim();
                hideEmailError();
                
                if (!email) {
                    showEmailError('Please enter your email address.');
                    return;
                }
                
                if (!isValidEmail(email)) {
                    showEmailError('Please enter a valid email address.');
                    return;
                }
                
                // Disable button during submission
                submitEmailBtn.disabled = true;
                submitEmailBtn.textContent = 'Submitting...';
                
                const success = await sendEmailToWorkflow(email, pendingPropertyName);
                
                if (success) {
                    emailCollected = true;
                    showEmailSuccess('Email submitted successfully! You\'ll receive personalized recommendations.');
                    hideEmailCollection();
                    
                    if (pendingPropertyName) {
                        displayMessage(`Perfect! I've sent your viewing request for "${pendingPropertyName}" to our team. You'll receive an email with scheduling options shortly.`, 'bot');
                        pendingPropertyName = null;
                    } else {
                        displayMessage('Thank you! You\'ll now receive personalized property recommendations via email.', 'bot');
                    }
                } else {
                    showEmailError('Failed to submit email. Please try again.');
                    submitEmailBtn.disabled = false;
                    submitEmailBtn.textContent = 'Submit Email';
                }
            });
        }
        
        if (skipEmailBtn) {
            skipEmailBtn.addEventListener('click', () => {
                hideEmailCollection();
                if (pendingPropertyName) {
                    displayMessage(`I understand you'd like to schedule a viewing for "${pendingPropertyName}". You can always provide your email later for faster scheduling.`, 'bot');
                    pendingPropertyName = null;
                }
            });
        }
        
        if (userEmailInput) {
            userEmailInput.addEventListener('keypress', (event) => {
                if (event.key === 'Enter') {
                    submitEmailBtn.click();
                }
            });
            
            userEmailInput.addEventListener('input', () => {
                hideEmailError();
            });
        }
    }

    async function sendMessage() {
        const messageText = userInput.value.trim();
        if (messageText === '') return;

        displayMessage(messageText, 'user');
        userInput.value = '';
        displayMessage('...', 'bot'); // Typing indicator
        
        // Check if we should show email collection (after 3 messages)
        if (messageHistory[currentChatId] && messageHistory[currentChatId].length >= 3 && !emailCollected) {
            // Delay showing email collection to avoid interrupting the current response
            setTimeout(() => {
                showEmailCollection();
            }, 2000);
        }

        try {
            const response = await fetch(N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ message: messageText }),
                mode: 'cors'
            });

            if (!response.ok) {
                console.error(`HTTP error! Status: ${response.status}`);
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Response data:', data); // Debug logging
            
            chatBox.removeChild(chatBox.lastChild); // Remove typing indicator

            // --- UPGRADED LOGIC: Check for property data or simple text ---
            // Handle array response (temporary fix)
            if (Array.isArray(data) && data.length > 0) {
                const firstItem = data[0];
                if (firstItem.properties && firstItem.properties.length > 0) {
                    // We received property results, display them as cards
                    displayMessage("Great! I found a few properties for you:", 'bot');
                    firstItem.properties.forEach(item => displayPropertyCard(item.json || item));
                } else if (firstItem.text) {
                    // It's a regular text message
                    displayMessage(firstItem.text, 'bot');
                } else if (firstItem.output) {
                    // Handle output field
                    displayMessage(firstItem.output, 'bot');
                } else {
                    // Try to display the raw response
                    displayMessage(JSON.stringify(firstItem), 'bot');
                }
            } else if (data.properties && data.properties.length > 0) {
                // We received property results, display them as cards
                displayMessage("Great! I found a few properties for you:", 'bot');
                data.properties.forEach(item => displayPropertyCard(item.json));
            } else if (data.text) {
                // It's a regular text message
                displayMessage(data.text, 'bot');
            } else if (data.output) {
                // Handle output field
                displayMessage(data.output, 'bot');
            } else {
                // Fallback for unexpected response
                console.error('Unexpected response structure:', data);
                displayMessage("Sorry, I couldn't process that. Please try again.", 'bot');
            }

        } catch (error) {
            console.error('Error sending message to n8n:', error);
            chatBox.removeChild(chatBox.lastChild); // Remove typing indicator
            
            // Check if it's a CORS error
            if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
                displayMessage('Connection error: The chatbot server is not responding. This might be due to CORS restrictions or server issues. Please check the webhook URL and server configuration.', 'bot');
            } else {
                displayMessage('Sorry, something went wrong. Please try again.', 'bot');
            }
        }
    }
    
    // --- Voice Recording Functions ---
    async function toggleVoiceRecording() {
        if (isRecording) {
            stopRecording();
        } else {
            await startRecording();
        }
    }
    
    async function startRecording() {
        try {
            // Check if MediaRecorder is supported
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('MediaDevices API not supported');
            }
            
            // Request microphone access
            stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100
                } 
            });
            
            // Check if MediaRecorder supports webm
            let mimeType = 'audio/webm;codecs=opus';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'audio/webm';
                if (!MediaRecorder.isTypeSupported(mimeType)) {
                    mimeType = 'audio/mp4';
                }
            }
            
            // Create MediaRecorder
            mediaRecorder = new MediaRecorder(stream, {
                mimeType: mimeType
            });
            
            audioChunks = [];
            
            // Handle data available
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };
            
            // Handle recording stop
            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: mimeType });
                sendVoiceToWebhook(audioBlob);
            };
            
            // Handle recording errors
            mediaRecorder.onerror = (event) => {
                console.error('MediaRecorder error:', event.error);
                displayMessage('❌ Recording error occurred. Please try again.', 'bot');
                stopRecording();
            };
            
            // Start recording
            mediaRecorder.start();
            isRecording = true;
            
            // Set recording timeout (30 seconds max)
            recordingTimeout = setTimeout(() => {
                if (isRecording) {
                    displayMessage('⏰ Recording timeout reached. Stopping...', 'bot');
                    stopRecording();
                }
            }, 30000);
            
            // Update UI
            voiceBtn.classList.add('recording');
            voiceBtn.innerHTML = '<i class="fas fa-stop"></i>';
            voiceBtn.title = 'Stop Recording';
            
            // Show recording message
            displayMessage('🎤 Recording... Speak now!', 'bot');
            
        } catch (error) {
            console.error('Error accessing microphone:', error);
            if (error.name === 'NotAllowedError') {
                alert('⚠️ Microphone access is required for voice assistant. Please allow microphone access and try again.');
            } else if (error.name === 'NotFoundError') {
                alert('⚠️ No microphone found. Please connect a microphone and try again.');
            } else if (error.name === 'NotSupportedError') {
                alert('⚠️ Voice recording is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Edge.');
            } else {
                alert('⚠️ Error accessing microphone. Please check your microphone settings and try again.');
            }
        }
    }
    
    function stopRecording() {
        if (mediaRecorder && isRecording) {
            mediaRecorder.stop();
            isRecording = false;
            
            // Clear recording timeout
            if (recordingTimeout) {
                clearTimeout(recordingTimeout);
                recordingTimeout = null;
            }
            
            // Stop all tracks
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                stream = null;
            }
            
            // Update UI
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceBtn.title = 'Voice Assistant';
            
            // Show processing message
            displayMessage('🔄 Processing your voice message...', 'bot');
        }
    }
    
    async function sendVoiceToWebhook(audioBlob) {
        try {
            // Convert audio blob to base64 for JSON transmission
            const base64Audio = await blobToBase64(audioBlob);
            
            // Send to webhook as JSON with voice flag
            const response = await fetch(VOICE_WEBHOOK_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    message: '[VOICE_MESSAGE]',
                    voiceData: base64Audio,
                    audioType: audioBlob.type,
                    isVoice: true,
                    timestamp: new Date().toISOString()
                }),
                mode: 'cors'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            
            // Check the response content type first
            const contentType = response.headers.get('content-type');
            console.log('Response content-type:', contentType);
            
            // Since the webhook returns JSON, parse it directly
            const jsonResponse = await response.json();
            console.log('Voice webhook response:', jsonResponse);
            
            // Handle the response based on the structure
            if (jsonResponse.error || jsonResponse.message) {
                displayMessage(`❌ ${jsonResponse.error || jsonResponse.message}`, 'bot');
                return;
            }
            
            // Check if we have text response from the AI agent
            if (jsonResponse.text || jsonResponse.output) {
                const responseText = jsonResponse.text || jsonResponse.output;
                displayMessage(`🎤 Voice received: ${responseText}`, 'bot');
                return;
            }
            
            // Check if we have an audio URL in the response
            if (jsonResponse.audioUrl) {
                // Load and play the audio from URL
                playAudioFromUrl(jsonResponse.audioUrl);
                return;
            }
            
            // If no specific response format, show the raw response
            displayMessage(`🎤 Voice received: ${JSON.stringify(jsonResponse)}`, 'bot');
            
        } catch (error) {
            console.error('Error sending voice to webhook:', error);
            if (error.message.includes('CORS')) {
                displayMessage('❌ CORS error: The voice webhook server needs to allow cross-origin requests. Please check the server configuration.', 'bot');
            } else if (error.message.includes('404')) {
                displayMessage('❌ Voice webhook not found (404). Please check the webhook URL configuration.', 'bot');
            } else {
                displayMessage('❌ Sorry, there was an error processing your voice message. Please try again.', 'bot');
            }
        }
    }
    
    // Helper function to convert blob to base64
    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = reader.result.split(',')[1]; // Remove data:audio/webm;base64, prefix
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }
    
    // Helper function to play audio from URL
    function playAudioFromUrl(audioUrl) {
        try {
            // Create a new audio element
            const audio = new Audio();
            audio.src = audioUrl;
            audio.controls = true;
            audio.style.width = '100%';
            audio.style.marginTop = '8px';
            
            // Clear previous audio if exists
            const existingAudio = voiceResponse.querySelector('audio');
            if (existingAudio) {
                existingAudio.remove();
            }
            
            // Add new audio element
            voiceResponse.appendChild(audio);
            
            // Show voice response UI
            voiceResponse.style.display = 'block';
            
            // Play audio
            audio.play().catch(playError => {
                console.error('Audio play failed:', playError);
                displayMessage('🔊 Click the play button to hear the voice response', 'bot');
            });
            
            // Handle audio events
            audio.onended = () => {
                // Hide voice response after playing
                setTimeout(() => {
                    voiceResponse.style.display = 'none';
                }, 2000);
            };
            
            audio.onerror = (error) => {
                console.error('Audio error:', error);
                displayMessage('❌ Error loading audio. Please try again.', 'bot');
                voiceResponse.style.display = 'none';
            };
            
        } catch (error) {
            console.error('Error playing audio from URL:', error);
            displayMessage('❌ Error playing audio response. Please try again.', 'bot');
        }
    }
    
    function playVoiceResponse(audioBlob) {
        try {
            // Create audio URL
            const audioUrl = URL.createObjectURL(audioBlob);
            
            // Create a new audio element to avoid caching issues
            const audio = new Audio();
            audio.src = audioUrl;
            audio.controls = true;
            audio.style.width = '100%';
            audio.style.marginTop = '8px';
            
            // Set MIME type if available
            if (audioBlob.type) {
                audio.type = audioBlob.type;
            }
            
            // Clear previous audio if exists
            const existingAudio = voiceResponse.querySelector('audio');
            if (existingAudio) {
                existingAudio.remove();
            }
            
            // Add new audio element
            voiceResponse.appendChild(audio);
            
            // Show voice response UI
            voiceResponse.style.display = 'block';
            
            // Play audio
            audio.play().catch(playError => {
                console.error('Audio play failed:', playError);
                // Try to play with user interaction
                displayMessage('🔊 Click the play button to hear the voice response', 'bot');
            });
            
            // Handle audio events
            audio.onended = () => {
                // Hide voice response after playing
                setTimeout(() => {
                    voiceResponse.style.display = 'none';
                    // Clean up the URL
                    URL.revokeObjectURL(audioUrl);
                }, 2000);
            };
            
            audio.onerror = (error) => {
                console.error('Audio error:', error);
                console.log('Audio blob type:', audioBlob.type);
                console.log('Audio blob size:', audioBlob.size);
                
                // Try to convert the blob to a different format
                if (audioBlob.type.includes('mp3') || audioBlob.type.includes('mpeg')) {
                    displayMessage('🔊 Voice response received! Click the play button to listen.', 'bot');
                } else {
                    displayMessage('❌ Audio format not supported. Please try again.', 'bot');
                }
                voiceResponse.style.display = 'none';
                URL.revokeObjectURL(audioUrl);
            };
            
            // Handle load events
            audio.onloadeddata = () => {
                console.log('Audio loaded successfully');
            };
            
            audio.oncanplay = () => {
                console.log('Audio can play');
            };
            
        } catch (error) {
            console.error('Error playing voice response:', error);
            displayMessage('❌ Error playing voice response. Please try again.', 'bot');
        }
    }
    
    // Test webhook connectivity
    async function testWebhookConnectivity() {
        try {
            console.log('Testing voice webhook connectivity...');
            const response = await fetch(VOICE_WEBHOOK_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    message: 'Voice webhook test',
                    isTest: true,
                    timestamp: new Date().toISOString()
                }),
                mode: 'cors'
            });
            console.log('Voice webhook test response:', response.status);
            if (response.ok) {
                console.log('✅ Voice webhook is accessible');
            } else {
                console.warn('⚠️ Voice webhook returned status:', response.status);
            }
        } catch (error) {
            console.warn('Voice webhook connectivity test failed:', error);
        }
    }
});