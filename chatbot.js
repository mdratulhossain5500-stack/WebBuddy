/* =========================================================
   Rule-Based FAQ Chatbot Widget Logic (Vanilla JS)
   ========================================================= */

(function () {
  // ১. FAQ ডেটাসেট: আপাতত সম্ভাষণ (Greeting) ও বিদায় (Farewell) এন্ট্রি রাখা হয়েছে।
  // ভবিষ্যতে নিচের মতো করে নতুন এন্ট্রি বা "MEP LED light" ফ্রেজ সহজেই যুক্ত করা যাবে:
  // {
  //   id: 'mep_led_light',
  //   keywords: ['MEP LED light', 'mep light', 'এলইডি লাইট'],
  //   answer: 'MEP LED light সম্পর্কে বিস্তারিত তথ্য এখানে দিন।'
  // }
  const faqWidgetDataset = [
    {
      id: 'greeting',
      keywords: [
        'hi',
        'hello',
        'hey',
        'good morning',
        'good afternoon',
        'good evening',
        'হ্যালো',
        'হাই',
        'সালাম',
        'আসসালামু আলাইকুম',
        'শুভ সকাল'
      ],
      answer:
        'আসসালামু আলাইকুম / হ্যালো! 👋 আমি আপনার সহকারী চ্যাটবট। আজ আপনাকে কীভাবে সাহায্য করতে পারি?'
    },
    {
      id: 'farewell',
      keywords: [
        'bye',
        'goodbye',
        'see you',
        'take care',
        'বিদায়',
        'আল্লাহ হাফেজ',
        'ধন্যবাদ',
        'থ্যাংকস',
        'ভালো থাকবেন'
      ],
      answer:
        'ধন্যবাদ! 😊 আবার কথা হলে খুশি হবো। আল্লাহ হাফেজ / ভালো থাকবেন!'
    }
  ];

  const FAQ_WIDGET_WELCOME =
    'আসসালামু আলাইকুম / হ্যালো! 👋 স্বাগতম।\nআপনি আমাকে সম্ভাষণ (যেমন: hi, hello, সালাম) বা বিদায় (যেমন: bye, ধন্যবাদ, আল্লাহ হাফেজ) জানাতে পারেন।';

  const FAQ_WIDGET_FALLBACK =
    'দুঃখিত, আপনার বার্তাটির সাথে মিলে এমন কোনো নিয়ম খুঁজে পাইনি।\nআপনি নিচের মতো চেষ্টা করতে পারেন:\n• সম্ভাষণ: hi, hello, good morning, সালাম, আসসালামু আলাইকুম\n• বিদায়: bye, goodbye, ধন্যবাদ, আল্লাহ হাফেজ\n• অথবা ভবিষ্যতে যুক্ত হওয়া নির্দিষ্ট প্রশ্ন বা ফ্রেজ (যেমন: MEP LED light)';

  // ২. উইজেটের DOM তৈরি করে পেজে যুক্ত করা
  function renderWidgetDOM() {
    const container = document.createElement('div');
    container.id = 'faq-widget-root';
    container.innerHTML = `
      <button
        type="button"
        id="faq-widget-launcher"
        class="faq-widget-launcher"
        aria-label="চ্যাটবট খুলুন"
        title="চ্যাট করুন"
      >💬</button>

      <div
        id="faq-widget-box"
        class="faq-widget-box"
        role="dialog"
        aria-label="FAQ চ্যাটবট"
      >
        <div class="faq-widget-header">
          <div class="faq-widget-title-wrap">
            <h3>সহায়তা চ্যাটবট</h3>
            <span>Rule-Based FAQ সহকারী</span>
          </div>
          <div class="faq-widget-actions">
            <button
              type="button"
              id="faq-widget-clear-btn"
              class="faq-widget-btn"
              title="সব চ্যাট মুছে ফেলুন"
            >Clear Chat</button>
            <button
              type="button"
              id="faq-widget-close-btn"
              class="faq-widget-btn faq-widget-close-btn"
              aria-label="চ্যাটবট বন্ধ করুন"
              title="বন্ধ করুন"
            >✕</button>
          </div>
        </div>

        <div id="faq-widget-messages" class="faq-widget-messages"></div>

        <form id="faq-widget-form" class="faq-widget-form">
          <input
            type="text"
            id="faq-widget-input"
            class="faq-widget-input"
            placeholder="আপনার বার্তা লিখুন..."
            autocomplete="off"
            required
          />
          <button type="submit" class="faq-widget-send-btn">পাঠান</button>
        </form>
      </div>
    `;
    document.body.appendChild(container);
  }

  // ৩. Case-Insensitive টোকেনাইজেশন (শব্দ আলাদা করা)
  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[.,!?;:"'()\[\]{}\/\\]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  // ৪. নমনীয় Multi-Word Keyword Matching ও সর্বোচ্চ মিলের অগ্রাধিকার
  function findBestMatch(inputText) {
    const normalizedInput = inputText.toLowerCase().trim();
    const inputTokens = tokenize(normalizedInput);

    let bestEntry = null;
    let highestScore = 0;

    for (const entry of faqWidgetDataset) {
      let score = 0;

      for (const keyword of entry.keywords) {
        const normalizedKeyword = keyword.toLowerCase().trim();
        const keywordTokens = tokenize(normalizedKeyword);

        if (keywordTokens.length === 0) continue;

        // হুবহু শব্দ বা ফ্রেজ ম্যাচ
        const isSubstringMatch = normalizedInput.includes(normalizedKeyword);

        // নমনীয় টোকেন ম্যাচ: মাঝে অন্য শব্দ থাকলেও বা শব্দ ক্রম ভিন্ন হলেও .every() দিয়ে সব মূল শব্দ মিললে সত্য হবে
        const isTokenMatch = keywordTokens.every((token) =>
          inputTokens.includes(token)
        );

        if (isSubstringMatch || isTokenMatch) {
          // একাধিক শব্দের ফ্রেজ ম্যাচ হলে বেশি স্কোর যুক্ত করা হয়
          score += keywordTokens.length;
        }
      }

      // যে এন্ট্রিতে বেশি সংখ্যক কিওয়ার্ড বা ফ্রেজ ম্যাচ করবে সেটি অগ্রাধিকার পাবে
      if (score > highestScore) {
        highestScore = score;
        bestEntry = entry;
      }
    }

    return bestEntry ? bestEntry.answer : FAQ_WIDGET_FALLBACK;
  }

  // ৫. ইভেন্ট ও UI কন্ট্রোল
  document.addEventListener('DOMContentLoaded', () => {
    renderWidgetDOM();

    const launcher = document.getElementById('faq-widget-launcher');
    const chatBox = document.getElementById('faq-widget-box');
    const closeBtn = document.getElementById('faq-widget-close-btn');
    const clearBtn = document.getElementById('faq-widget-clear-btn');
    const messagesEl = document.getElementById('faq-widget-messages');
    const formEl = document.getElementById('faq-widget-form');
    const inputEl = document.getElementById('faq-widget-input');

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function addMessage(text, sender = 'bot') {
      const row = document.createElement('div');
      row.className = `faq-widget-row faq-widget-${sender}`;

      const bubble = document.createElement('div');
      bubble.className = 'faq-widget-bubble';
      bubble.textContent = text;

      row.appendChild(bubble);
      messagesEl.appendChild(row);
      scrollToBottom();
    }

    function showTypingIndicator() {
      if (document.getElementById('faq-widget-typing-row')) return;

      const row = document.createElement('div');
      row.className = 'faq-widget-row faq-widget-bot';
      row.id = 'faq-widget-typing-row';

      row.innerHTML = `
        <div class="faq-widget-bubble">
          <div class="faq-widget-typing">
            <span>বট লিখছে...</span>
            <div class="faq-widget-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
      `;

      messagesEl.appendChild(row);
      scrollToBottom();
    }

    function removeTypingIndicator() {
      const typingRow = document.getElementById('faq-widget-typing-row');
      if (typingRow) {
        typingRow.remove();
      }
    }

    // উইজেট খোলা ও বন্ধ করা
    launcher.addEventListener('click', () => {
      chatBox.classList.toggle('faq-widget-open');
      if (chatBox.classList.contains('faq-widget-open')) {
        inputEl.focus();
        scrollToBottom();
      }
    });

    closeBtn.addEventListener('click', () => {
      chatBox.classList.remove('faq-widget-open');
    });

    // চ্যাট ক্লিয়ার করে প্রাথমিক স্বাগত বার্তায় ফেরানো
    clearBtn.addEventListener('click', () => {
      messagesEl.innerHTML = '';
      addMessage(FAQ_WIDGET_WELCOME, 'bot');
      inputEl.focus();
    });

    // মেসেজ পাঠানো
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = inputEl.value.trim();
      if (!text) return;

      addMessage(text, 'user');
      inputEl.value = '';

      showTypingIndicator();
      const reply = findBestMatch(text);

      setTimeout(() => {
        removeTypingIndicator();
        addMessage(reply, 'bot');
      }, 650);
    });

    // প্রাথমিক স্বাগত বার্তা
    addMessage(FAQ_WIDGET_WELCOME, 'bot');
  });
})();
