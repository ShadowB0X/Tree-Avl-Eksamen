import AvLTree from "./AvLTree.js";

let tree;

let nodePositions = {};
let targetPositions = {};
let fadeAlpha = {};

let highlightNode = null;
let highlightRotation = null;

let highlightedPath = [];       
let zoomScale = 1;              
let offsetX = 0;
let offsetY = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

const dropOffset = 50;
const moveSpeed = 0.15;
const fadeSpeed = 15;

window.setup = function () {
    createCanvas(1000, 600);

    tree = new AvLTree();

    document.getElementById("insertBtn").onclick = Insert;
    document.getElementById("randomBtn").onclick = insertRandom;
    document.getElementById("deleteBtn").onclick = Delete;

    canvas.onwheel = function (e) {
        e.preventDefault();
        zoomScale += e.deltaY * -0.001;
        zoomScale = constrain(zoomScale, 0.4, 2.2);
    };

};

window.draw = function () {
    background(245);

    push();
    translate(offsetX, offsetY);
    scale(zoomScale);

    updateAnimation();
    drawConnections(tree.root);
    drawNodes(tree.root);

    pop();
};

function Insert() {
    const value = parseInt(document.getElementById("valueInput").value);
    if (isNaN(value)) return;

    tree.insert(value);
    displayLog(tree.events);

    highlightNode = null;
    highlightRotation = null;
    highlightedPath = [];

    const last = tree.events[tree.events.length - 1];
    if (last?.type === "compare") highlightNode = last.node;
    if (last?.type === "rotate") highlightRotation = last.at;

    computeLayout(tree.root, width / 2, 60, 200);
    document.getElementById("valueInput").value = "";
}

function computeLayout(node, x, y, spread) {
    if (!node) return;

    targetPositions[node.value] = { x, y };

    if (!nodePositions[node.value]) {
        nodePositions[node.value] = { x, y: y - dropOffset };
        fadeAlpha[node.value] = 0;
    }

    computeLayout(node.left, x - spread, y + 80, spread * 0.6);
    computeLayout(node.right, x + spread, y + 80, spread * 0.6);
}

function updateAnimation() {
    for (let key in targetPositions) {
        const target = targetPositions[key];
        const pos = nodePositions[key];

        pos.x = lerp(pos.x, target.x, moveSpeed);
        pos.y = lerp(pos.y, target.y, moveSpeed);

        if (fadeAlpha[key] < 255) fadeAlpha[key] += fadeSpeed;
    }
}

function drawConnections(node) {
    if (!node) return;

    const pos = nodePositions[node.value];

    if (node.left) {
        const left = nodePositions[node.left.value];
        stroke(0, 120);
        line(pos.x, pos.y, left.x, left.y);
    }

    if (node.right) {
        const right = nodePositions[node.right.value];
        stroke(0, 120);
        line(pos.x, pos.y, right.x, right.y);
    }

    drawConnections(node.left);
    drawConnections(node.right);
}

function drawNodes(node) {
    if (!node) return;

    const pos = nodePositions[node.value];
    const alpha = fadeAlpha[node.value] ?? 255;

    let inPath = highlightedPath.includes(node.value);

    if (inPath) fill(180, 230, 255, alpha);
    else if (node.value === highlightRotation) fill(255, 130, 130, alpha);
    else if (node.value === highlightNode) fill(255, 255, 140, alpha);
    else fill(200, alpha);

    stroke(0);
    ellipse(pos.x, pos.y, 40, 40);

    noStroke();
    fill(0);
    textAlign(CENTER, CENTER);

    text(node.value, pos.x, pos.y - 5);

    const bf = getBalanceOf(node);
    textSize(10);
    text(`bf:${bf}`, pos.x, pos.y + 8);

    drawNodes(node.left);
    drawNodes(node.right);
}

function getBalanceOf(node) {
    let l = tree.getHeight(node.left);
    let r = tree.getHeight(node.right);
    return l - r;
}

function displayLog(events) {
    const log = document.getElementById("logBox");
    log.innerHTML = "";

    events.forEach(evt => {
        const line = document.createElement("div");
        line.textContent = evt.message + (evt.pseudo ? " | " + evt.pseudo : "");
        log.appendChild(line);
    });
}

function insertRandom() {
    const value = Math.floor(Math.random() * 100) + 1;
    document.getElementById("valueInput").value = value;
    Insert();
}

function Delete() {
    const value = parseInt(document.getElementById("valueInput").value);
    if (isNaN(value)) return;

    if (tree.delete) {
        tree.delete(value);
    }

    displayLog(tree.events);

    highlightNode = null;
    highlightRotation = null;
    highlightedPath = [];

    const last = tree.events[tree.events.length - 1];
    if (last?.type === "compare") highlightNode = last.node;
    if (last?.type === "rotate") highlightRotation = last.at;

    computeLayout(tree.root, width / 2, 60, 200);
    document.getElementById("valueInput").value = "";
}

