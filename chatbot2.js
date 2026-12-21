(function () {
  "use strict";

  // Built-in rules for greetings and farewells
  const builtInRules = [
    {
      keywords: ["হাই", "হ্যালো", "সালাম", "আসসালামু আলাইকুম", "hi", "hello", "hey", "salam"],
      answer: "হ্যালো! আপনাকে কীভাবে সাহায্য করতে পারি? আমাদের সেবা সম্পর্কে যেকোনো প্রশ্ন লিখুন।"
    },
    {
      keywords: ["বাই", "ধন্যবাদ", "থ্যাংকস", "খোদা হাফেজ", "আল্লাহ হাফেজ", "bye", "thanks", "thank you", "goodbye"],
      answer: "আপনাকেও ধন্যবাদ! যেকোনো প্রয়োজনে আবার মেসেজ করুন। ভালো থাকবেন!"
    }
  ];

  const WELCOME_MESSAGE = "স্বাগতম! আমি আপনার FAQ অ্যাসিস্ট্যান্ট। আপনার প্রশ্নটি নিচে লিখুন।";
  const FALLBACK_MESSAGE = "দুঃখিত, আমি আপনার প্রশ্নটি বুঝতে পারিনি। অনুগ্রহ করে অন্যভাবে লিখুন অথবা আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।";

  let faqRules = [];
  let isTyping = false;

  // Create Chatbot UI dynamically
  function initChatbot() {
    // Prevent duplicate injection
    if (document.querySelector(".faq-bot-toggle")) return;

    // 1. Floating Toggle Button
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "faq-bot-toggle";
    toggleBtn.type = "button";
    toggleBtn.setAttribute("aria-label", "Open AI FAQ Chatbot");
    toggleBtn.textContent = "AI";

    // 2. Chatbox Container
    const container = document.createElement("div");
    container.className = "faq-bot-container";

    // Header
    const header = document.createElement("div");
    header.className = "faq-bot-header";

    const title = document.createElement("h3");
    title.className = "faq-bot-title";
    title.textContent = "AI সহায়তা কেন্দ্র";

    const actions = document.createElement("div");
    actions.className = "faq-bot-header-actions";

    const clearBtn = document.createElement("button");
    clearBtn.className = "faq-bot-action-btn";
    clearBtn.type = "button";
    clearBtn.textContent = "Clear";
    clearBtn.title = "চ্যাট মুছে ফেলুন";

    const closeBtn = document.createElement("button");
    closeBtn.className = "faq-bot-action-btn faq-bot-close-btn";
    closeBtn.type = "button";
    closeBtn.innerHTML = "&times;";
    closeBtn.title = "বন্ধ করুন";

    actions.appendChild(clearBtn);
    actions.appendChild(closeBtn);
    header.appendChild(title);
    header.appendChild(actions);

    // Messages Container
    const messagesArea = document.createElement("div");
    messagesArea.className = "faq-bot-messages";

    // Input Area
    const inputArea = document.createElement("form");
    inputArea.className = "faq-bot-input-area";

    const inputField = document.createElement("input");
    inputField.className = "faq-bot-input";
    inputField.type = "text";
    inputField.placeholder = "আপনার প্রশ্ন লিখুন...";
    inputField.autocomplete = "off";

    const sendBtn = document.createElement("button");
    sendBtn.className = "faq-bot-send-btn";
    sendBtn.type = "submit";
    sendBtn.textContent = "পাঠান";

    inputArea.appendChild(inputField);
    inputArea.appendChild(sendBtn);

    // Assemble Container
    container.appendChild(header);
    container.appendChild(messagesArea);
    container.appendChild(inputArea);

    // Append to body
    document.body.appendChild(toggleBtn);
    document.body.appendChild(container);

    // Helper: Append Message
    function addMessage(text, sender) {
      const msgDiv = document.createElement("div");
      msgDiv.className = `faq-bot-msg faq-bot-msg-${sender}`;
      msgDiv.textContent = text;
      messagesArea.appendChild(msgDiv);
      messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // Helper: Show/Hide Typing Indicator
    function showTypingIndicator() {
      const typingDiv = document.createElement("div");
      typingDiv.className = "faq-bot-typing";
      typingDiv.id = "faq-bot-typing-indicator";
      typingDiv.innerHTML = 'বট লিখছে<span class="faq-bot-dots">...</span>';
      messagesArea.appendChild(typingDiv);
      messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    function removeTypingIndicator() {
      const existing = document.getElementById("faq-bot-typing-indicator");
      if (existing) existing.remove();
    }

    // Show initial welcome message
    addMessage(WELCOME_MESSAGE, "bot");

    // Load faq.txt
    loadFaqData();

    // Event Listeners
    toggleBtn.addEventListener("click", function () {
      container.classList.toggle("faq-bot-open");
      if (container.classList.contains("faq-bot-open")) {
        inputField.focus();
      }
    });

    closeBtn.addEventListener("click", function () {
      container.classList.remove("faq-bot-open");
    });

    clearBtn.addEventListener("click", function () {
      messagesArea.innerHTML = "";
      addMessage(WELCOME_MESSAGE, "bot");
    });

    inputArea.addEventListener("submit", function (e) {
      e.preventDefault();
      const userText = inputField.value.trim();
      if (!userText || isTyping) return;

      addMessage(userText, "user");
      inputField.value = "";
      isTyping = true;

      showTypingIndicator();

      // Simulate typing delay before replying
      setTimeout(function () {
        removeTypingIndicator();
        const reply = findAnswer(userText);
        addMessage(reply, "bot");
        isTyping = false;
      }, 650);
    });
  }

  // Fetch and parse faq.txt with format: (Keyword1, Keyword2)- Answer
  function loadFaqData() {
    fetch("faq.txt")
      .then(function (response) {
        if (!response.ok) {
          throw new Error("faq.txt লোড করা যায়নি");
        }
        return response.text();
      })
      .then(function (text) {
        const lines = text.split(/\r?\n/);
        const parsedRules = [];

        lines.forEach(function (line) {
          const trimmed = line.trim();
          if (!trimmed) return;

          // Match format: (Keyword1, Keyword2)- Answer
          const match = trimmed.match(/^\(([^)]+)\)\s*-\s*(.+)$/);
          if (match) {
            const keywords = match[1]
              .split(",")
              .map(function (k) {
                return k.trim().toLowerCase();
              })
              .filter(Boolean);
            const answer = match[2].trim();

            if (keywords.length > 0 && answer) {
              parsedRules.push({ keywords, answer });
            }
          }
        });

        faqRules = parsedRules;
      })
      .catch(function (err) {
        console.warn("FAQ Bot Warning:", err.message);
      });
  }

  // Case-insensitive keyword matching using .includes()
  function findAnswer(userMessage) {
    const normalizedMsg = userMessage.toLowerCase();

    // Combine faq.txt rules and built-in rules
    const allRules = faqRules.concat(builtInRules);

    for (let i = 0; i < allRules.length; i++) {
      const rule = allRules[i];
      for (let j = 0; j < rule.keywords.length; j++) {
        if (normalizedMsg.includes(rule.keywords[j])) {
          return rule.answer;
        }
      }
    }

    return FALLBACK_MESSAGE;
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatbot);
  } else {
    initChatbot();
  }
})();