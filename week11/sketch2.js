let lineCount = 150;
let pointCount = 200;

let handPose;
let video;
let hands = [];


let sliders = [];
let boxCount = 8;
let boxSize = 18;
let boxSpacing = 90;
let effectRadius = 180;

let waveSound;
let notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];

let audioStarted = false;

function preload() {
  handPose = ml5.handPose();
  waveSound = loadSound("wave sound.mp3");
}

function setup() {
  createCanvas(900, 600);

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  handPose.detectStart(video, gotHands);

  
  let startX = width / 2 - ((boxCount - 1) * boxSpacing) / 2;
  let trackTop = 60;
  let trackBottom = height / 2 - 60;

  for (let i = 0; i < boxCount; i++) {
    let osc = new p5.Oscillator("sine");
    osc.freq(notes[i % notes.length]); 
    osc.amp(0);

    sliders.push({
      x: startX + i * boxSpacing,
      y: trackBottom,
      minY: trackTop,
      maxY: trackBottom,
      osc: osc
    });
  }
}

function mousePressed() {
  if (!audioStarted) {
    userStartAudio();
    for (let s of sliders) {
      s.osc.start();
    }
  
    waveSound.loop();
    

    audioStarted = true;
  }
}

function draw() {
  background(30);

  let fingerX = -1000;
  let fingerY = -1000;
  let hasHand = hands.length > 0;

  if (hasHand) {
    let index = hands[0].keypoints[8];
    fingerX = map(index.x, 0, video.width, width, 0);
    fingerY = map(index.y, 0, video.height, 0, height);
  }

  // --- 1. 绘制下半部分的波浪 ---
  noFill();
  stroke(255, 160);
  strokeWeight(0.5);

  for (let i = 0; i < lineCount; i++) {
    let baseY = map(i, 0, lineCount - 1, height / 2, height);

    beginShape();
    for (let j = 0; j < pointCount; j++) {
      let t = j / (pointCount - 1);
      let x = map(t, 0, 1, 0, width);

      let strength = 0.2;

      if (hasHand) {
        let d = dist(x, baseY, fingerX, fingerY);
        let influence = map(d, 0, effectRadius, 1, 0, true);
        strength += pow(influence, 2) * 0.8;
      }

      let n = noise(t * 2, i * 0.015, frameCount * 0.003);
      let offset1 = map(n, 0, 1, -180, 180);
      let offset2 = sin(t * 10 + i * 0.01) * 65;
      let offset3 = sin(t * 12 - i ) * 25;

      let y = baseY + (offset1 + offset2 + offset3) * strength;
      vertex(x, y);
    }
    endShape();
  }

  updateSlidersByWave(hasHand, fingerX, fingerY);
  drawSliders();
  if (hasHand) {
    noStroke();
    fill(255, 100);
    circle(fingerX, fingerY, 10);
  }

  if (!audioStarted) {
    noStroke();
    fill(200, 160);
    textSize(13);
    textAlign(LEFT, TOP);
    text("click the screen first", 20, 20);
  }

  if (audioStarted && waveSound) {
    let isWaving = hasHand && fingerY > height / 2 - effectRadius;

    if (isWaving) {
      if (!waveSound.isPlaying()) {
        waveSound.loop();
      }
    } else {
      if (waveSound.isPlaying()) {
        waveSound.pause(); 
      }
    }
  }


}

function updateSlidersByWave(hasHand, fingerX, fingerY) {
  for (let i = 0; i < sliders.length; i++) {
    let s = sliders[i];

    let pushStrength = 0;
    if (hasHand) {
      let d = dist(s.x, height / 2, fingerX, fingerY);
      let influence = map(d, 0, effectRadius, 1, 0.5, true);
      pushStrength = pow(influence, 2);
    }

    let t = s.x / width;
    let waveBob = (noise(t * 2, 0, frameCount * 0.003) - 0.5) * 16;

    let targetY = map(pushStrength, 0, 1, s.maxY, s.minY) + waveBob;
    targetY = constrain(targetY, s.minY, s.maxY);

    s.y = lerp(s.y, targetY, 0.15);

    if (audioStarted) {
      let maxVol = 0.5 / boxCount;
      let vol = map(s.y, s.maxY - 15, s.minY, 0, maxVol, true);
      s.osc.amp(vol, 0.08);
    }
  }
}

function drawSliders() {
  push();
  rectMode(CENTER);

  for (let i = 0; i < sliders.length; i++) {
    let s = sliders[i];

    stroke(210, 50);
    strokeWeight(1);
    line(s.x, s.minY, s.x, s.maxY);

    let liftAlpha = map(s.y, s.maxY, s.minY, 0, 220, true);
    fill(230, liftAlpha);
    stroke(210, 180);
    strokeWeight(1.2);
    rect(s.x, s.y, boxSize, boxSize);
  }
  pop();
}

function gotHands(results) {
  hands = results;
}