const runButton = document.getElementById("runButton");
const resultOutput = document.getElementById("result-output");
const canvas = document.getElementById("dfaCanvas");
const ctx = canvas.getContext("2d");

runButton.addEventListener("click", () => {
  try {
    const states = document.getElementById("states").value.split(",").map(s => s.trim());
    const alphabet = document.getElementById("alphabet").value.split(",").map(a => a.trim());
    const startState = document.getElementById("startState").value.trim();
    const acceptStates = document.getElementById("acceptStates").value.split(",").map(a => a.trim());
    const transitions = JSON.parse(document.getElementById("transitions").value);
    const input = document.getElementById("inputString").value.trim();

    drawDiagram(states, transitions, acceptStates, startState);

    let currentState = startState;
    const path = [currentState];

    for (const symbol of input) {
      if (!alphabet.includes(symbol)) throw new Error(`Invalid symbol: ${symbol}`);
      currentState = transitions[currentState][symbol];
      path.push(currentState);
    }

    let accepted = acceptStates.includes(currentState);
    resultOutput.innerHTML = accepted
      ? `<p style="color:green;">✅ String accepted! Final State: ${currentState}</p>`
      : `<p style="color:red;">❌ Rejected. Ended at ${currentState}</p>`;

    animateTraversal(path, states);
  } catch (err) {
    resultOutput.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
  }
});

function drawDiagram(states, transitions, acceptStates, startState) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const positions = {};
  const radius = 35;
  const centerY = canvas.height / 2;
  const spacing = canvas.width / (states.length + 1);

  // Draw states
  states.forEach((state, i) => {
    const x = spacing * (i + 1);
    positions[state] = { x, y: centerY };
    ctx.beginPath();
    ctx.arc(x, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Double circle for accept state
    if (acceptStates.includes(state)) {
      ctx.beginPath();
      ctx.arc(x, centerY, radius - 6, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // Start arrow
    if (state === startState) {
      ctx.beginPath();
      ctx.moveTo(x - radius - 25, centerY);
      ctx.lineTo(x - radius, centerY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - radius - 5, centerY - 5);
      ctx.lineTo(x - radius, centerY);
      ctx.lineTo(x - radius - 5, centerY + 5);
      ctx.fill();
    }

    ctx.fillStyle = "#000";
    ctx.font = "16px Poppins";
    ctx.textAlign = "center";
    ctx.fillText(state, x, centerY + 5);
  });

  // Draw transitions
  ctx.font = "14px Poppins";
  ctx.strokeStyle = "#666";
  Object.entries(transitions).forEach(([from, edges]) => {
    Object.entries(edges).forEach(([symbol, to]) => {
      if (from === to) {
        // self loop
        const { x, y } = positions[from];
        ctx.beginPath();
        ctx.arc(x, y - radius, 20, 0, Math.PI, true);
        ctx.stroke();
        ctx.fillText(symbol, x, y - radius - 25);
      } else {
        const fromPos = positions[from];
        const toPos = positions[to];
        ctx.beginPath();
        ctx.moveTo(fromPos.x + radius, fromPos.y);
        ctx.lineTo(toPos.x - radius, toPos.y);
        ctx.stroke();
        ctx.fillText(symbol, (fromPos.x + toPos.x) / 2, fromPos.y - 10);
      }
    });
  });
}

function animateTraversal(path, states) {
  let i = 0;
  const radius = 35;
  const centerY = canvas.height / 2;
  const spacing = canvas.width / (states.length + 1);

  const interval = setInterval(() => {
    drawDiagram(states, JSON.parse(document.getElementById("transitions").value),
      document.getElementById("acceptStates").value.split(",").map(a => a.trim()),
      document.getElementById("startState").value.trim());

    const current = path[i];
    const x = spacing * (states.indexOf(current) + 1);
    ctx.beginPath();
    ctx.arc(x, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "#00b894";
    ctx.lineWidth = 4;
    ctx.stroke();

    i++;
    if (i >= path.length) clearInterval(interval);
  }, 800);
}
