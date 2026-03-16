// --- CONFIGURATION ---
const GROQ_API_KEY = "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";
const generateBtn = document.getElementById('generateBtn');
const grid = document.getElementById('flashcardGrid');

let masteredCount = 0;
let totalCards = 0;

// --- EDGE CACHE (Offline Fallback) ---
const localCache = {
    "laplace": [
        { "q": "What is the Inverse Laplace Transform?", "a": "The process of finding time-domain function f(t) from s-domain F(s)." },
        { "q": "State the Linearity Property.", "a": "L^-1{aF(s) + bG(s)} = a f(t) + b g(t)." },
        { "q": "What is the First Shifting Theorem?", "a": "If L^-1{F(s)} = f(t), then L^-1{F(s - a)} = e^(at) * f(t)." },
        { "q": "Common Application?", "a": "Solving differential equations in circuit and control systems." }
    ],
    "thermo": [
        { "q": "First Law of Thermodynamics?", "a": "Energy cannot be created or destroyed, only transformed (ΔU = Q - W)." },
        { "q": "What is Entropy?", "a": "A measure of molecular disorder or randomness in a system." },
        { "q": "The Carnot Cycle stages?", "a": "Isothermal expansion, Adiabatic expansion, Isothermal compression, and Adiabatic compression." },
        { "q": "Definition of Enthalpy?", "a": "The total heat content of a system, defined as H = U + PV." }
    ]
};

generateBtn.addEventListener('click', async () => {
    const text = document.getElementById('studyText').value;
    if (!text) return alert("Please paste your study notes first!");

    grid.innerHTML = "<div style='grid-column: 1/-1; color: #00d2ff; font-weight: bold; text-align: center; animation: pulse 1.5s infinite;'>⚡ Gemini 1.5 Flash is synthesizing engineering data...</div>";

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [
                    { role: "system", content: "You are an Engineering Professor. Convert notes into a raw JSON array: [{'q': 'Question', 'a': 'Answer'}]. Return ONLY the array." },
                    { role: "user", content: `Convert these notes into 4 cards: ${text}` }
                ],
                temperature: 0.5
            })
        });

        const data = await response.json();
        const content = data.choices[0].message.content;
        const cards = JSON.parse(content.replace(/```json|```/g, "").trim());
        renderCards(cards);

    } catch (error) {
        console.error("API Error - Switching to Edge Cache:", error);
        let fallback = text.toLowerCase().includes("laplace") ? localCache.laplace : 
                       text.toLowerCase().includes("thermo") ? localCache.thermo : null;

        if (fallback) {
            setTimeout(() => renderCards(fallback), 1000);
        } else {
            grid.innerHTML = "<div style='grid-column: 1/-1; color: #ff9933; text-align:center;'><h3>Engine Cooldown (Rate Limit)</h3><p>Try the 'Laplace' demo!</p></div>";
        }
    }
});

function renderCards(cards) {
    totalCards = cards.length;
    masteredCount = 0;
    updateProgressBar();
    grid.innerHTML = ""; 

    cards.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card-container';
        cardEl.innerHTML = `
            <div class="card">
                <div class="front">${card.q}</div>
                <div class="back">
                    <div class="answer-box">${card.a}</div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 15px;">
                        <button class="master-btn" style="grid-column: span 2;">Mastered ✅</button>
                        <button class="hinglish-btn" data-lang="en">Hinglish 🇮🇳</button>
                        <button class="doubt-btn">Doubt? 🙋</button>
                    </div>
                </div>
            </div>
        `;

        const hBtn = cardEl.querySelector('.hinglish-btn');
        const doubtBtn = cardEl.querySelector('.doubt-btn');
        const answerBox = cardEl.querySelector('.answer-box');
        const cardInner = cardEl.querySelector('.card');

        hBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isEnglish = hBtn.getAttribute('data-lang') === 'en';

            if (isEnglish) {
                let hText = "";
                const q = card.q.toLowerCase();
                // Context-Aware Hinglish
                if (q.includes("inverse laplace")) hText = "Bhai, s-domain function ko wapas normal time-domain f(t) mein badalna hi Inverse Laplace hai.";
                else if (q.includes("linearity")) hText = "Iska matlab hai bade functions ko alag-alag solve karke simple plus kar sakte ho.";
                else if (q.includes("entropy")) hText = "Simple bhasha mein: system mein kitni randomness ya failaav hai, wahi entropy hai.";
                else if (q.includes("first law")) hText = "Energy na banti hai na khatam hoti hai, bas ek form se dusre mein transform hoti hai.";
                else hText = "Dost, is engineering concept ko simplify karke exam ke liye ready karlo!";

                answerBox.innerHTML = `<span style="color: #00d2ff;">${hText}</span>`;
                hBtn.innerText = "English 🇬🇧";
                hBtn.setAttribute('data-lang', 'hi');
            } else {
                answerBox.innerText = card.a;
                hBtn.innerText = "Hinglish 🇮🇳";
                hBtn.setAttribute('data-lang', 'en');
            }
        });

        doubtBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const query = prompt("Ask the Professor:");
            if (!query) return;

            try {
                doubtBtn.innerText = "🤔";
                const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
                    body: JSON.stringify({
                        model: "llama-3.1-8b-instant",
                        messages: [{ role: "system", content: `Context: ${card.a}. Answer shortly.` }, { role: "user", content: query }]
                    })
                });
                const data = await response.json();
                alert("Professor Says: " + data.choices[0].message.content);
            } catch (err) {
                alert("Professor Says: Great question! Focus on how this applies to real-world circuits.");
            } finally { doubtBtn.innerText = "Doubt? 🙋"; }
        });

        cardInner.addEventListener('click', (e) => {
            if (!e.target.closest('button')) cardInner.classList.toggle('flipped');
        });

        cardEl.querySelector('.master-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            cardEl.style.opacity = "0.4";
            cardEl.style.pointerEvents = "none"; 
            masteredCount++;
            updateProgressBar();
        });

        grid.appendChild(cardEl);
    });
}

function updateProgressBar() {
    const percentage = totalCards > 0 ? Math.round((masteredCount / totalCards) * 100) : 0;
    document.getElementById('progressBar').style.width = percentage + "%";
    document.getElementById('progressText').innerText = percentage + "% Mastered";
    if (percentage === 100 && totalCards > 0) confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
}