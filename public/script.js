let messages = [];

// Runs when user clicks send button or presses Enter
async function sendMessage() {
  const input = document.getElementById("userInput");
  const text = input.value.trim();
  if (!text) return;

  // Add user message to history and screen
  messages.push({ role: "user", content: text });
  appendBubble(text, "user");
  input.value = "";

  // Show typing indicator
  showTyping();

  try {
    // Send full history to server.js → server calls Anthropic
    const res = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages }),
    });

    const data = await res.json();

    // Remove typing dots and show reply
    removeTyping();
    messages.push({ role: "assistant", content: data.reply });
    appendBubble(data.reply, "bot");

  } catch (err) {
    removeTyping();
    appendBubble("Something went wrong. Try again.", "bot");
  }
}

// Creates and adds a chat bubble to the screen
function appendBubble(text, sender) {
  const feed = document.getElementById("chatFeed");

  const row = document.createElement("div");
  row.className = `message-row ${sender === "bot" ? "bot-row" : "user-row"}`;

  if (sender === "bot") {
    const avatar = document.createElement("div");
    avatar.className = "small-avatar";
    avatar.textContent = "M";
    row.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = `bubble ${sender === "bot" ? "bot-bubble" : "user-bubble"}`;
  bubble.textContent = text;
  row.appendChild(bubble);

  feed.appendChild(row);
  feed.scrollTop = feed.scrollHeight; // auto-scroll to bottom
}

// Shows animated typing dots
function showTyping() {
  const feed = document.getElementById("chatFeed");

  const row = document.createElement("div");
  row.className = "message-row bot-row";
  row.id = "typingIndicator";

  const avatar = document.createElement("div");
  avatar.className = "small-avatar";
  avatar.textContent = "M";

  const bubble = document.createElement("div");
  bubble.className = "bubble bot-bubble typing-bubble";
  bubble.innerHTML = `
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
  `;

  row.appendChild(avatar);
  row.appendChild(bubble);
  feed.appendChild(row);
  feed.scrollTop = feed.scrollHeight;
}

// Removes the typing dots
function removeTyping() {
  const el = document.getElementById("typingIndicator");
  if (el) el.remove();
}

// Enter = send, Shift+Enter = new line
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("userInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
});