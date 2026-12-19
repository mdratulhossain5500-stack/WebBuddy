# WebBuddy
WebBuddy is a lightweight, responsive rule-based chat widget built with HTML, CSS, and Vanilla JS for easy website integration. Without a server or API, it offers flexible keyword matching, greetings and farewells, typing indicator, auto-scroll, fallback message, and clear chat to give visitors quick initial responses.

# Adding to Website and adding new FQA

**1. How to Add It to Your Website:**
* Place `chatbot.css` and `chatbot.js` in your website project folder.
* Add the CSS link inside the `<head>` section of your main HTML file:
  <link rel="stylesheet" href="chatbot.css" />
  
* Add the JS script right before the closing `</body>` tag of your main HTML file:
  <script src="chatbot.js"></script>

**2. How to Add New Questions, Answers, or Keywords:**
* Add a new object inside the `faqWidgetDataset` array in `chatbot.js`.
* Include `id`, `keywords` (an array of single words or multi-word phrases), and `answer`:
  {
    id: 'mep_led_light',
    keywords: ['MEP LED light', 'mep light', 'led bulb'],
    answer: 'Write your answer here.'
  }
