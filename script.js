// Experiment Steps Configuration
const STEPS = [
    {
        id: 0,
        title: "Welcome",
        instruction: "Click Start to begin the fluorescein synthesis experiment. Hover over equipment to learn about them.",
        action: null,
        voice: "Welcome to the Fluorescein Synthesis Lab. Click Start to begin the experiment."
    },
    {
        id: 1,
        title: "Step 1: Add Magnetic Bead",
        instruction: "Click on the magnetic bead to add it to the round bottom flask. This will help with stirring during the reaction.",
        action: "bead",
        voice: "Step 1: Click on the magnetic bead to add it to the round bottom flask."
    },
    {
        id: 2,
        title: "Step 2: Weigh Phthalic Anhydride",
        instruction: "Click on the Phthalic Anhydride bottle to weigh 0.5g on the digital scale.",
        action: "phthalic",
        voice: "Step 2: Weigh 0.5 grams of Phthalic Anhydride using the digital scale."
    },
    {
        id: 3,
        title: "Step 3: Weigh Resorcinol",
        instruction: "Click on the Resorcinol bottle to weigh 0.75g and add it to the flask.",
        action: "resorcinol",
        voice: "Step 3: Weigh 0.75 grams of Resorcinol and add it to the flask."
    },
    {
        id: 4,
        title: "Step 4: Add Sulfuric Acid",
        instruction: "Carefully add 2-3 drops of concentrated H₂SO₄. This acts as a catalyst for the reaction.",
        action: "h2so4",
        voice: "Step 4: Carefully add 2 to 3 drops of concentrated sulfuric acid. This acts as a catalyst."
    },
    {
        id: 5,
        title: "Step 5: Heat & Stir",
        instruction: "Turn on the heating mantle and magnetic stirrer. Heat the mixture for 5-10 minutes until it melts and becomes dark red.",
        action: "heat",
        voice: "Step 5: Heat the mixture with stirring for 5 to 10 minutes until it becomes dark red."
    },
    {
        id: 6,
        title: "Step 6: Cool & Add Water",
        instruction: "Allow the mixture to cool, then add distilled water to dissolve the product.",
        action: "water",
        voice: "Step 6: Let the mixture cool, then add distilled water to dissolve the product."
    },
    {
        id: 7,
        title: "Step 7: Add Ammonia",
        instruction: "Add ammonia solution to make the solution basic. This converts fluorescein to its fluorescent form.",
        action: "ammonia",
        voice: "Step 7: Add ammonia solution to convert fluorescein to its fluorescent form."
    },
    {
        id: 8,
        title: "Step 8: Observe Fluorescence",
        instruction: "Observe the bright green fluorescence! Fluorescein absorbs UV light and emits visible green light.",
        action: "observe",
        voice: "Step 8: Observe the bright green fluorescence. Fluorescein absorbs ultraviolet light and emits visible green light."
    },
    {
        id: 9,
        title: "Experiment Complete!",
        instruction: "Congratulations! You have successfully synthesized fluorescein. This compound is used in medical diagnostics and as a tracer dye.",
        action: null,
        voice: "Congratulations! You have successfully synthesized fluorescein. This compound is used in medical diagnostics and as a tracer dye."
    }
];

// State
let currentStep = 0;
let voiceEnabled = true;
let canProceed = true;
let observations = [];

// DOM Elements
const stepTitle = document.getElementById('stepTitle');
const stepInstruction = document.getElementById('stepInstruction');
const actionHint = document.getElementById('actionHint');
const nextBtn = document.getElementById('nextBtn');
const resetBtn = document.getElementById('resetBtn');
const voiceBtn = document.getElementById('voiceBtn');
const observationPanel = document.getElementById('observationPanel');
const observationList = document.getElementById('observationList');
const scaleDisplay = document.querySelector('.scale-display');
const flaskLiquid = document.getElementById('flaskLiquid');
const magneticBead = document.getElementById('magneticBead');
const heatingMantle = document.getElementById('heatingMantle');
const bubbles = document.getElementById('bubbles');
const mainFlask = document.getElementById('mainFlask');
const beakerLiquid = document.getElementById('beakerLiquid');

// Chemical bottles
const chemicals = {
    bead: document.getElementById('bead'),
    phthalic: document.getElementById('phthalic'),
    resorcinol: document.getElementById('resorcinol'),
    h2so4: document.getElementById('h2so4'),
    water: document.getElementById('water'),
    ammonia: document.getElementById('ammonia')
};

// Flask state
let flaskContents = {
    color: 'transparent',
    fillLevel: 0
};

// Voice synthesis
function speak(text) {
    if (!voiceEnabled) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // Try to get a good voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Female')) ||
                          voices.find(v => v.lang.startsWith('en')) ||
                          voices[0];
    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }
    
    window.speechSynthesis.speak(utterance);
}

// Update step indicators
function updateStepIndicators() {
    document.querySelectorAll('.step').forEach((step, index) => {
        step.classList.remove('active', 'completed');
        if (index + 1 < currentStep) {
            step.classList.add('completed');
            step.innerHTML = '✓';
        } else if (index + 1 === currentStep) {
            step.classList.add('active');
            step.innerHTML = `<span>${index + 1}</span>`;
        } else {
            step.innerHTML = `<span>${index + 1}</span>`;
        }
    });
}

// Update UI for current step
function updateUI() {
    const step = STEPS[currentStep];
    
    stepTitle.textContent = step.title;
    stepInstruction.textContent = step.instruction;
    
    // Update button text
    if (currentStep === 0) {
        nextBtn.textContent = 'Start';
    } else if (currentStep === STEPS.length - 1) {
        nextBtn.textContent = 'Restart';
    } else {
        nextBtn.textContent = 'Next Step';
    }
    
    // Update step indicators
    updateStepIndicators();
    
    // Highlight relevant chemical
    Object.values(chemicals).forEach(c => {
        c.classList.remove('highlight');
    });
    
    if (step.action && chemicals[step.action]) {
        chemicals[step.action].classList.add('highlight');
        actionHint.textContent = `👆 Click on the ${step.action === 'h2so4' ? 'H₂SO₄' : step.action} bottle`;
        actionHint.classList.add('visible');
        canProceed = false;
        nextBtn.disabled = true;
    } else if (step.action === 'heat') {
        actionHint.textContent = '🔥 Click on the heating mantle to start heating';
        actionHint.classList.add('visible');
        canProceed = false;
        nextBtn.disabled = true;
    } else if (step.action === 'observe') {
        performObserve();
        actionHint.classList.remove('visible');
        canProceed = true;
        nextBtn.disabled = false;
    } else {
        actionHint.classList.remove('visible');
        canProceed = true;
        nextBtn.disabled = false;
    }
    
    // Speak the instruction
    speak(step.voice);
}

// Add observation
function addObservation(text) {
    observations.push(text);
    const li = document.createElement('li');
    li.textContent = text;
    observationList.appendChild(li);
    observationPanel.classList.add('visible');
}

// Update flask appearance
function updateFlask(color, fillLevel, addBubbles = false) {
    flaskContents.color = color;
    flaskContents.fillLevel = fillLevel;
    
    flaskLiquid.style.background = color;
    flaskLiquid.style.height = `${fillLevel}%`;
    
    if (addBubbles) {
        createBubbles();
    }
}

// Create bubbles
function createBubbles() {
    bubbles.innerHTML = '';
    for (let i = 0; i < 8; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.style.left = `${20 + Math.random() * 60}%`;
        bubble.style.animationDelay = `${Math.random() * 1.5}s`;
        bubbles.appendChild(bubble);
    }
}

// Remove bubbles
function removeBubbles() {
    bubbles.innerHTML = '';
}

// Chemical click handlers
function handleChemicalClick(chemicalId) {
    const step = STEPS[currentStep];
    
    if (step.action !== chemicalId) return;
    
    chemicals[chemicalId].classList.add('active');
    
    setTimeout(() => {
        chemicals[chemicalId].classList.remove('active', 'highlight');
        chemicals[chemicalId].classList.add('used');
        
        switch(chemicalId) {
            case 'bead':
                magneticBead.classList.add('visible');
                addObservation('Magnetic bead added to flask');
                break;
                
            case 'phthalic':
                // Show weighing animation
                document.querySelector('.scale').classList.add('active');
                animateWeight(0.5);
                setTimeout(() => {
                    updateFlask('#f5f5dc', 15);
                    addObservation('0.5g Phthalic Anhydride weighed and added');
                }, 2000);
                break;
                
            case 'resorcinol':
                animateWeight(0.75);
                setTimeout(() => {
                    updateFlask('#ffe4d4', 30);
                    addObservation('0.75g Resorcinol weighed and added');
                }, 2000);
                break;
                
            case 'h2so4':
                updateFlask('#fff8dc', 35);
                addObservation('Conc. H₂SO₄ added (catalyst)');
                break;
                
            case 'water':
                updateFlask('rgba(139, 90, 43, 0.6)', 60);
                addObservation('Distilled water added - product dissolving');
                break;
                
            case 'ammonia':
                updateFlask('rgba(57, 255, 20, 0.7)', 70);
                addObservation('Ammonia added - solution becoming basic');
                break;
        }
        
        canProceed = true;
        nextBtn.disabled = false;
        actionHint.classList.remove('visible');
    }, 500);
}

// Animate weight display
function animateWeight(targetWeight) {
    let weight = 0;
    const increment = targetWeight / 20;
    const interval = setInterval(() => {
        weight += increment;
        if (weight >= targetWeight) {
            weight = targetWeight;
            clearInterval(interval);
        }
        scaleDisplay.textContent = `${weight.toFixed(2)} g`;
    }, 100);
}

// Handle heating
function handleHeat() {
    if (STEPS[currentStep].action !== 'heat') return;
    
    heatingMantle.classList.add('active');
    magneticBead.classList.add('spinning');
    
    // Color change animation
    let progress = 0;
    const colorInterval = setInterval(() => {
        progress += 5;
        if (progress <= 100) {
            const r = Math.round(255 - (255 - 139) * (progress / 100));
            const g = Math.round(248 - (248 - 0) * (progress / 100));
            const b = Math.round(220 - (220 - 0) * (progress / 100));
            updateFlask(`rgb(${r}, ${g}, ${b})`, 35 + progress * 0.1, progress > 30);
        } else {
            clearInterval(colorInterval);
            updateFlask('#8b0000', 45, true);
            addObservation('Mixture heated - turned dark red');
            
            setTimeout(() => {
                heatingMantle.classList.remove('active');
                magneticBead.classList.remove('spinning');
                removeBubbles();
                canProceed = true;
                nextBtn.disabled = false;
                actionHint.classList.remove('visible');
            }, 2000);
        }
    }, 100);
}

// Perform observation
function performObserve() {
    mainFlask.classList.add('glowing');
    updateFlask('rgba(57, 255, 20, 0.8)', 70);
    addObservation('Bright green fluorescence observed!');
    addObservation('Fluorescein synthesis complete');
}

// Reset experiment
function resetExperiment() {
    currentStep = 0;
    observations = [];
    observationList.innerHTML = '';
    observationPanel.classList.remove('visible');
    
    // Reset flask
    flaskLiquid.style.height = '0%';
    flaskLiquid.style.background = 'transparent';
    magneticBead.classList.remove('visible', 'spinning');
    mainFlask.classList.remove('glowing');
    heatingMantle.classList.remove('active');
    removeBubbles();
    
    // Reset scale
    scaleDisplay.textContent = '0.00 g';
    
    // Reset chemicals
    Object.values(chemicals).forEach(c => {
        c.classList.remove('used', 'highlight', 'active');
    });
    
    updateUI();
}

// Next step
function nextStep() {
    if (currentStep === STEPS.length - 1) {
        resetExperiment();
        return;
    }
    
    if (!canProceed && currentStep !== 0) return;
    
    currentStep++;
    updateUI();
}

// Toggle voice
function toggleVoice() {
    voiceEnabled = !voiceEnabled;
    voiceBtn.classList.toggle('muted', !voiceEnabled);
    voiceBtn.textContent = voiceEnabled ? '🔊' : '🔇';
    
    if (!voiceEnabled) {
        window.speechSynthesis.cancel();
    }
}

// Event listeners
nextBtn.addEventListener('click', nextStep);
resetBtn.addEventListener('click', resetExperiment);
voiceBtn.addEventListener('click', toggleVoice);

// Chemical bottle clicks
Object.entries(chemicals).forEach(([id, element]) => {
    element.addEventListener('click', () => handleChemicalClick(id));
});

// Heating mantle click
document.getElementById('heatingSetup').addEventListener('click', handleHeat);

// Initialize voices (needed for some browsers)
window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
};

// Initial UI update
updateUI();
